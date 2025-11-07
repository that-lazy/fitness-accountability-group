import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

const expiresIn = '7d';

export const signToken = (payload) =>
  jwt.sign(payload, env.jwtSecret, {
    expiresIn,
  });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);
