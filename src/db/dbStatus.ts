import fs from 'fs';
import { DB_STATUS } from './db';
import { DatabaseStatus } from './types';

class DbStatus {
  getStatus = (): DatabaseStatus => {
    if (!fs.existsSync(DB_STATUS)) {
      return 'no-file';
    }

    try {
      const status = fs.readFileSync(DB_STATUS, 'utf8') as DatabaseStatus;
      return status;
    } catch {
      return 'corrupted';
    }
  };

  setCreated = () => {
    try {
      fs.writeFileSync(DB_STATUS, 'ready');
    } catch {
      return 'corrupted';
    }
  };
}

export const dbStatus = new DbStatus();
