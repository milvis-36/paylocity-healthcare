import fs from 'fs';
import { db, DB_PATH } from './db';
import { dbStatus } from './dbStatus';
import { createTablesMigration } from './migrate';
import { DatabaseStatus } from './types';

class DbChecker {
  checkOrCreateAsync = async (): Promise<DatabaseStatus> => {
    const fileExists = fs.existsSync(DB_PATH);

    if (!fileExists) {
      return 'no-file';
    }

    try {
      const result = await db.query.benefitCosts.findFirst();

      return !result ? 'no-data' : 'ready';
    } catch {
      createTablesMigration();

      return 'needs-migrate';
    }
  };
  checkOrCreateSync = () => {
    const status = dbStatus.getStatus();
    if (status !== 'ready') {
      createTablesMigration();
      return false;
    }

    return true;
  };
}

export const dbChecker = new DbChecker();
