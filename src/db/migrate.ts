import { sql } from 'drizzle-orm';
import { db } from './db';

export async function runMigrations() {
  try {
    // Create employees table
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS employees (
        id TEXT PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        pay_rate REAL NOT NULL DEFAULT 2000,
        paychecks_per_year INTEGER NOT NULL DEFAULT 26,
        created_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create dependents table
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS dependents (
        id TEXT PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        relationship TEXT NOT NULL CHECK (relationship IN ('spouse', 'child', 'other')),
        employee_id TEXT NOT NULL,
        created_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
      )
    `);

    // Create benefit costs table (base costs)
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS benefit_costs (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        type TEXT NOT NULL CHECK (type IN ('employee', 'dependent')),
        created_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create discounts table
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS discounts (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL UNIQUE,
        description TEXT NOT NULL,
        percentage REAL NOT NULL CHECK (percentage >= 0 AND percentage <= 100),
        valid_from TEXT NOT NULL,
        valid_to TEXT,
        active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
        created_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create benefit costs accepted table (relationships with calculated discounts)
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS benefit_costs_accepted (
        id TEXT PRIMARY KEY,
        employee_id TEXT NOT NULL,
        benefit_cost_id TEXT NOT NULL,
        valid_from TEXT NOT NULL,
        valid_to TEXT,
        discount_percentage REAL NOT NULL DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
        accepted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_date TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
        FOREIGN KEY (benefit_cost_id) REFERENCES benefit_costs(id) ON DELETE CASCADE
      )
    `);

    // Create indexes for better performance
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email)`,
    );
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_dependents_employee_id ON dependents(employee_id)`,
    );
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_benefit_costs_type ON benefit_costs(type)`,
    );
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_discounts_active ON discounts(active)`,
    );
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_discounts_valid_from ON discounts(valid_from)`,
    );
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_benefit_costs_accepted_employee_id ON benefit_costs_accepted(employee_id)`,
    );
    await db.run(
      sql`CREATE INDEX IF NOT EXISTS idx_benefit_costs_accepted_benefit_cost_id ON benefit_costs_accepted(benefit_cost_id)`,
    );

    console.log('✅ Migrations completed successfully');
    return true;
  } catch (error) {
    console.error('❌ Migration failed:', error);
    return false;
  }
}
