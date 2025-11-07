import createError from 'http-errors';
import mongoose from 'mongoose';

import { ProgressLog } from '../models/ProgressLog.js';
import { Group } from '../models/Group.js';
import { User } from '../models/User.js';
import { catchAsync } from '../utils/catchAsync.js';
import { getIO } from '../socket/index.js';

const sanitizeLog = (log) => log.toObject({ versionKey: false });

const assertMembership = async (groupId, userId) => {
  const group = await Group.findById(groupId);
  if (!group) {
    throw createError(404, 'Group not found');
  }
  const isMember = group.members.some((memberId) => memberId.toString() === userId);
  if (!isMember) {
    throw createError(403, 'You are not a member of this group');
  }
  return group;
};

export const logProgress = catchAsync(async (req, res) => {
  const { groupId, activity, value, date } = req.body;

  if (!groupId || !activity) {
    throw createError(400, 'Group ID and activity are required');
  }

  await assertMembership(groupId, req.user.id);

  const log = await ProgressLog.create({
    userId: req.user.id,
    groupId,
    activity,
    value,
    date: date ? new Date(date) : undefined,
  });

  const sanitized = sanitizeLog(log);

  getIO().to(groupId).emit('progress:new', sanitized);

  res.status(201).json({ log: sanitized });
});

export const getGroupProgress = catchAsync(async (req, res) => {
  const { groupId } = req.params;

  await assertMembership(groupId, req.user.id);

  const logs = await ProgressLog.find({ groupId })
    .populate('userId', 'name')
    .sort({ date: -1 });

  res.json({ logs: logs.map(sanitizeLog) });
});

export const getUserProgress = catchAsync(async (req, res) => {
  const { userId } = req.params;

  if (userId !== req.user.id) {
    throw createError(403, 'You can only view your own progress');
  }

  const logs = await ProgressLog.find({ userId })
    .populate('groupId', 'name')
    .sort({ date: -1 });

  res.json({ logs: logs.map(sanitizeLog) });
});

const calculateStreak = (dateSet) => {
  const sorted = [...dateSet].sort((a, b) => new Date(b) - new Date(a));
  if (sorted.length === 0) return 0;

  let streak = 1;
  let prev = new Date(sorted[0]);

  for (let i = 1; i < sorted.length; i += 1) {
    const current = new Date(sorted[i]);
    const diffDays = Math.round((prev - current) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak += 1;
      prev = current;
    } else if (diffDays === 0) {
      continue;
    } else {
      break;
    }
  }

  return streak;
};

const assignBadge = (streak) => {
  if (streak >= 30) return 'Legend';
  if (streak >= 14) return 'Warrior';
  if (streak >= 7) return 'Sprinter';
  if (streak >= 3) return 'Starter';
  return 'Newbie';
};

export const getGroupSummary = catchAsync(async (req, res) => {
  const { groupId } = req.params;

  await assertMembership(groupId, req.user.id);

  const objectId = new mongoose.Types.ObjectId(groupId);

  const [groupLogs, members] = await Promise.all([
    ProgressLog.aggregate([
      { $match: { groupId: objectId } },
      {
        $group: {
          _id: {
            userId: '$userId',
            date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          },
          activities: { $push: '$$ROOT' },
          totalValue: { $sum: '$value' },
        },
      },
      {
        $group: {
          _id: '$_id.userId',
          dailyEntries: {
            $push: {
              date: '$_id.date',
              totalValue: '$totalValue',
              entries: '$activities',
            },
          },
          totalValue: { $sum: '$totalValue' },
        },
      },
    ]),
    User.find({ joinedGroups: objectId }).select('name email'),
  ]);

  const memberMap = new Map(members.map((member) => [member._id.toString(), member]));

  const dailyTotalsMap = new Map();

  const leaderboard = groupLogs
    .map((entry) => {
      const userId = entry._id.toString();
      const dates = new Set(entry.dailyEntries.map((d) => d.date));
      const streak = calculateStreak(dates);
      const badge = assignBadge(streak);

      entry.dailyEntries.forEach((d) => {
        const current = dailyTotalsMap.get(d.date) || 0;
        dailyTotalsMap.set(d.date, current + d.totalValue);
      });

      return {
        userId,
        name: memberMap.get(userId)?.name || 'Unknown',
        totalValue: entry.totalValue,
        streak,
        badge,
        dailyEntries: entry.dailyEntries,
      };
    })
    .sort((a, b) => b.totalValue - a.totalValue);

  const recentLogs = await ProgressLog.find({ groupId })
    .populate('userId', 'name')
    .sort({ date: -1 })
    .limit(20);

  const dailyTotals = [...dailyTotalsMap.entries()]
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  res.json({
    leaderboard,
    recentLogs: recentLogs.map(sanitizeLog),
    dailyTotals,
  });
});
