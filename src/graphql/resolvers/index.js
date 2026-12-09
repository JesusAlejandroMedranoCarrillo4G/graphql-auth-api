import profileResolvers from './profile.resolvers.js';
import userResolvers from './user.resolvers.js';

const resolvers = {
  Query: {
    ...userResolvers.Query
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...profileResolvers.Mutation
  },
  User: userResolvers.User,
  Profile: profileResolvers.Profile
};

export default resolvers;
