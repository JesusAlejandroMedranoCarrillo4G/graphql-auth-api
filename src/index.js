import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import resolvers from './graphql/resolvers/index.js';
import typeDefs from './graphql/typeDefs/index.js';
import { getUserFromAuthHeader } from './utils/auth.js';

await connectDB();

const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, {
  listen: { port: env.port, host: '0.0.0.0' },
  context: async ({ req }) => ({
    user: await getUserFromAuthHeader(req.headers.authorization)
  })
});

console.log(`GraphQL server ready at ${url}`);
