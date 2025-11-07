import createError from 'http-errors';

import { Group } from '../models/Group.js';
import { User } from '../models/User.js';
import { catchAsync } from '../utils/catchAsync.js';

const sanitizeGroup = (group) => {
  const obj = group.toObject({ versionKey: false });
  return obj;
};

export const listGroups = catchAsync(async (req, res) => {
  const groups = await Group.find({ members: req.user.id })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ groups });
});

export const createGroup = catchAsync(async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    throw createError(400, 'Group name is required');
  }

  const group = await Group.create({
    name,
    description,
    createdBy: req.user.id,
    members: [req.user.id],
  });

  await User.findByIdAndUpdate(req.user.id, {
    $addToSet: { joinedGroups: group._id },
  });

  res.status(201).json({ group: sanitizeGroup(group) });
});

export const joinGroup = catchAsync(async (req, res) => {
  const { inviteCode } = req.body;

  if (!inviteCode) {
    throw createError(400, 'Invite code is required');
  }

  const group = await Group.findOne({ inviteCode: inviteCode.toUpperCase() });

  if (!group) {
    throw createError(404, 'Group not found');
  }

  if (group.members.some((memberId) => memberId.toString() === req.user.id)) {
    throw createError(409, 'You are already a member of this group');
  }

  group.members.push(req.user.id);
  await group.save();

  await User.findByIdAndUpdate(req.user.id, {
    $addToSet: { joinedGroups: group._id },
  });

  res.json({ group: sanitizeGroup(group) });
});

export const getGroup = catchAsync(async (req, res) => {
  const { id } = req.params;

  const group = await Group.findById(id)
    .populate('members', 'name email')
    .populate('createdBy', 'name email');

  if (!group) {
    throw createError(404, 'Group not found');
  }

  if (!group.members.some((memberId) => memberId._id?.toString() === req.user.id)) {
    throw createError(403, 'You are not a member of this group');
  }

  res.json({ group: sanitizeGroup(group) });
});

export const removeMember = catchAsync(async (req, res) => {
  const { id, userId } = req.params;

  const group = await Group.findById(id);

  if (!group) {
    throw createError(404, 'Group not found');
  }

  if (group.createdBy.toString() !== req.user.id) {
    throw createError(403, 'Only the group admin can remove members');
  }

  if (group.createdBy.toString() === userId) {
    throw createError(400, 'Cannot remove the group admin');
  }

  group.members = group.members.filter((memberId) => memberId.toString() !== userId);
  await group.save();

  await User.findByIdAndUpdate(userId, {
    $pull: { joinedGroups: group._id },
  });

  res.json({ success: true });
});
