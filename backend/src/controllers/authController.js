import bcrypt from 'bcryptjs';
import createError from 'http-errors';

import { User } from '../models/User.js';
import { signToken } from '../utils/jwt.js';
import { catchAsync } from '../utils/catchAsync.js';

const SALT_ROUNDS = 10;

const sanitizeUser = (user) => user.toSafeObject();

export const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw createError(400, 'Name, email, and password are required');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw createError(409, 'Email already in use');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({ name, email, passwordHash });
  const token = signToken({ id: user._id.toString() });

  res.status(201).json({ user: sanitizeUser(user), token });
});

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw createError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw createError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    throw createError(401, 'Invalid email or password');
  }

  const token = signToken({ id: user._id.toString() });

  res.json({ user: sanitizeUser(user), token });
});

export const getProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    throw createError(404, 'User not found');
  }

  res.json({ user: sanitizeUser(user) });
});
