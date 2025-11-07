import createError from 'http-errors';

import { Challenge } from '../models/Challenge.js';
import { Group } from '../models/Group.js';
import { catchAsync } from '../utils/catchAsync.js';
import { getIO } from '../socket/index.js';

const sanitizeChallenge = (challenge) => challenge.toObject({ versionKey: false });

const assertAdmin = async (groupId, userId) => {
  const group = await Group.findById(groupId);
  if (!group) {
    throw createError(404, 'Group not found');
  }
  if (group.createdBy.toString() !== userId) {
    throw createError(403, 'Only the group admin can perform this action');
  }
  return group;
};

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

export const createChallenge = catchAsync(async (req, res) => {
  const { groupId, title, description, startDate, endDate } = req.body;

  if (!groupId || !title || !startDate || !endDate) {
    throw createError(400, 'Group ID, title, start date, and end date are required');
  }

  await assertAdmin(groupId, req.user.id);

  const challenge = await Challenge.create({
    groupId,
    title,
    description,
    startDate,
    endDate,
  });

  const sanitized = sanitizeChallenge(challenge);

  getIO().to(groupId).emit('challenge:new', sanitized);

  res.status(201).json({ challenge: sanitized });
});

export const joinChallenge = catchAsync(async (req, res) => {
  const { id } = req.params;

  const challenge = await Challenge.findById(id);

  if (!challenge) {
    throw createError(404, 'Challenge not found');
  }

  await assertMembership(challenge.groupId, req.user.id);

  if (challenge.participants.some((participantId) => participantId.toString() === req.user.id)) {
    throw createError(409, 'You are already part of this challenge');
  }

  challenge.participants.push(req.user.id);
  await challenge.save();

  const sanitized = sanitizeChallenge(challenge);

  getIO().to(challenge.groupId.toString()).emit('challenge:update', sanitized);

  res.json({ challenge: sanitized });
});

export const completeChallenge = catchAsync(async (req, res) => {
  const { id } = req.params;

  const challenge = await Challenge.findById(id);

  if (!challenge) {
    throw createError(404, 'Challenge not found');
  }

  await assertMembership(challenge.groupId, req.user.id);

  challenge.completed.set(req.user.id, true);
  await challenge.save();

  const sanitized = sanitizeChallenge(challenge);

  getIO().to(challenge.groupId.toString()).emit('challenge:update', sanitized);

  res.json({ challenge: sanitized });
});

export const getGroupChallenges = catchAsync(async (req, res) => {
  const { groupId } = req.params;

  await assertMembership(groupId, req.user.id);

  const challenges = await Challenge.find({ groupId })
    .populate('participants', 'name')
    .sort({ startDate: -1 });

  res.json({ challenges: challenges.map(sanitizeChallenge) });
});
