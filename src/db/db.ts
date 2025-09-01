import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './schema';

export const DB_PATH = './data/database.sqlite';
export const DB_STATUS = './data/database.status.txt';

// Create libsql client
const client = createClient({
  url: `file:${DB_PATH}`,
});

// Create Drizzle instance with schema
export const db = drizzle(client, { schema });

export type Database = typeof db;

// // Database connection helper
// export const getDatabase = () => {
//   return db;
// };

// Close database connection (useful for cleanup)
export const closeDatabase = () => {
  client.close();
};
