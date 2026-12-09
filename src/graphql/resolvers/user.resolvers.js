import { GraphQLError } from 'graphql';
import mongoose from 'mongoose';
import AccessLog from '../../models/AccessLog.js';
import Profile from '../../models/Profile.js';
import User from '../../models/User.js';
import { comparePassword, hashPassword, signToken } from '../../utils/auth.js';
import { requireAdmin, requireAuth } from '../../utils/guards.js';

function badUserInput(message) {
  return new GraphQLError(message, { extensions: { code: 'BAD_USER_INPUT' } });
}

function normalizeRegisterInput(input) {
  return {
    username: input.username?.trim() ?? '',
    email: input.email?.trim().toLowerCase() ?? '',
    password: input.password ?? '',
    firstName: input.firstName?.trim() ?? '',
    lastName: input.lastName?.trim() ?? '',
    phone: input.phone?.trim() ?? ''
  };
}

function validateRegisterInput(input) {
  for (const field of ['username', 'email', 'password', 'firstName', 'lastName']) {
    if (!input[field]) {
      throw badUserInput(`${field} is required.`);
    }
  }

  if (input.password.length < 6) {
    throw badUserInput('Password must contain at least 6 characters.');
  }
}

async function logLoginAttempt({ user = null, email, status, reason = null }) {
  await AccessLog.create({ user, email, status, reason });
}

export default {
  Query: {
    me: (_parent, _args, context) => requireAuth(context),
    users: async (_parent, _args, context) => {
      requireAdmin(context);
      return await User.find().sort({ createdAt: -1 });
    }
  },
  Mutation: {
    register: async (_parent, { input }) => {
      const cleanInput = normalizeRegisterInput(input);
      validateRegisterInput(cleanInput);

      const duplicate = await User.findOne({
        $or: [{ email: cleanInput.email }, { username: cleanInput.username }]
      });
      if (duplicate) {
        throw badUserInput('Email or username is already in use.');
      }

      const user = await User.create({
        username: cleanInput.username,
        email: cleanInput.email,
        password: await hashPassword(cleanInput.password),
        role: 'USER'
      });

      let profile;
      try {
        profile = await Profile.create({
          user: user._id,
          firstName: cleanInput.firstName,
          lastName: cleanInput.lastName,
          phone: cleanInput.phone
        });
      } catch (error) {
        await User.findByIdAndDelete(user._id);
        throw error;
      }

      return { token: signToken(user), user, profile };
    },
    login: async (_parent, { input }) => {
      const email = input.email.trim().toLowerCase();
      const user = await User.findOne({ email }).select('+password');

      if (!user) {
        await logLoginAttempt({
          email: email || 'unknown',
          status: 'FAILED',
          reason: 'Invalid credentials'
        });
        throw new GraphQLError('Invalid credentials', {
          extensions: { code: 'UNAUTHENTICATED' }
        });
      }

      if (!user.isActive) {
        await logLoginAttempt({
          user: user._id,
          email: user.email,
          status: 'FAILED',
          reason: 'User account is deactivated'
        });
        throw new GraphQLError('User account is deactivated', {
          extensions: { code: 'FORBIDDEN' }
        });
      }

      if (!(await comparePassword(input.password, user.password))) {
        await logLoginAttempt({
          user: user._id,
          email: user.email,
          status: 'FAILED',
          reason: 'Invalid credentials'
        });
        throw new GraphQLError('Invalid credentials', {
          extensions: { code: 'UNAUTHENTICATED' }
        });
      }

      await logLoginAttempt({
        user: user._id,
        email: user.email,
        status: 'SUCCESS'
      });

      return { token: signToken(user), user };
    },
    deactivateUser: async (_parent, { userId }, context) => {
      const admin = requireAdmin(context);
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw badUserInput('userId must be a valid ObjectId.');
      }

      const user = await User.findById(userId);
      if (!user) {
        throw new GraphQLError('User not found', {
          extensions: { code: 'NOT_FOUND' }
        });
      }

      if (user._id.equals(admin._id)) {
        throw badUserInput('You cannot deactivate your own account.');
      }

      if (!user.isActive) {
        throw badUserInput('User account is already deactivated.');
      }

      user.isActive = false;
      user.deletedAt = new Date();
      await user.save();
      return user;
    }
  },
  User: {
    id: (parent) => parent._id.toString(),
    profile: async (parent) => await Profile.findOne({ user: parent._id }),
    createdAt: (parent) => parent.createdAt.toISOString(),
    updatedAt: (parent) => parent.updatedAt.toISOString(),
    deletedAt: (parent) => parent.deletedAt?.toISOString() ?? null
  }
};
