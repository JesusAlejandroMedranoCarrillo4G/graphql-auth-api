import { GraphQLError } from 'graphql';
import Profile from '../../models/Profile.js';
import { requireAuth } from '../../utils/guards.js';

export default {
  Mutation: {
    updateMyProfile: async (_parent, { input }, context) => {
      const user = requireAuth(context);
      const updates = {};

      for (const field of ['firstName', 'lastName', 'phone']) {
        if (Object.hasOwn(input, field)) {
          updates[field] = input[field];
        }
      }

      const profile = await Profile.findOneAndUpdate(
        { user: user._id },
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!profile) {
        throw new GraphQLError('Profile not found', {
          extensions: { code: 'NOT_FOUND' }
        });
      }

      return profile;
    }
  },
  Profile: {
    id: (parent) => parent._id.toString(),
    createdAt: (parent) => parent.createdAt.toISOString(),
    updatedAt: (parent) => parent.updatedAt.toISOString()
  }
};
