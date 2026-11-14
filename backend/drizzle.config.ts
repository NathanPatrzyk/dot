import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/adapters/drizzle/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.DB_PATH || './data/dot-backend.db',
  },
  verbose: true,
  strict: true,
});