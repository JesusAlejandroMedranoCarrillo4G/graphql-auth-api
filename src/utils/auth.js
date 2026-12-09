import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import User from '../models/User.js';

const SALT_ROUNDS = 10;

export function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function comparePassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

export function signToken(user) {
  return jwt.sign({ userId: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export async function getUserFromAuthHeader(authorization) {
  if (typeof authorization !== 'string') {
    return null;
  }

  const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);
  if (scheme?.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return null;
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return null;
  }

  if (
    typeof payload === 'string' ||
    typeof payload.userId !== 'string' ||
    !mongoose.Types.ObjectId.isValid(payload.userId)
  ) {
    return null;
  }

  const user = await User.findById(payload.userId);
  return user?.isActive === true ? user : null;
}
