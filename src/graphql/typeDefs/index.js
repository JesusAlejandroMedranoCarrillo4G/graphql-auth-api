import { gql } from 'graphql-tag';
import profileTypeDefs from './profile.typeDefs.js';
import userTypeDefs from './user.typeDefs.js';

const baseTypeDefs = gql`
  type Query {
    me: User
    users: [User!]!
  }

  type Mutation {
    _empty: Boolean
  }
`;

export default [baseTypeDefs, userTypeDefs, profileTypeDefs];
