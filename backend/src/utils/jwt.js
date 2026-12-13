import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export function signToken(payload, options = {}) {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: options.expiresIn || ENV.JWT_EXPIRES_IN,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, ENV.JWT_SECRET);
}
