import createError from 'http-errors';

import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(createError(401, 'Authorization header missing or malformed'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(createError(401, 'User not found'));
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    };

    return next();
  } catch (error) {
    return next(createError(401, 'Invalid or expired token'));
  }
};
