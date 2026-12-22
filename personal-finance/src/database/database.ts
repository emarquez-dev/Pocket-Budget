
import {
  SQLiteDatabase,
  openDatabaseAsync,
} from 'expo-sqlite';

const DATABASE_NAME = 'personal-finance.db';

let databasePromise: Promise<SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseAsync(DATABASE_NAME).then(
      async (database) => {
        await database.execAsync('PRAGMA foreign_keys = ON;');

        return database;
      },
    );
  }

  return databasePromise;
}
