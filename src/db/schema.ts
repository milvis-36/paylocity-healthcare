import { relations, sql } from 'drizzle-orm';
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// Employee table - root aggregate
export const employees = sqliteTable('employees', {
  id: text('id').primaryKey(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  email: text('email').notNull().unique(),
  paychecksPerYear: integer('paychecks_per_year').notNull().default(26),
  payRate: real('pay_rate').notNull().default(2000), // $2000 per paycheck
  createdDate: text('created_date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// Dependent table - child entity
export const dependents = sqliteTable('dependents', {
  id: text('id').primaryKey(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  relationship: text('relationship', {
    enum: ['spouse', 'child', 'other'],
  }).notNull(),
  employeeId: text('employee_id')
    .notNull()
    .references(() => employees.id, { onDelete: 'cascade' }),
  createdDate: text('created_date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// BenefitCost table - base costs
export const benefitCosts = sqliteTable('benefit_costs', {
  id: text('id').primaryKey(),
  amount: real('amount').notNull(),
  currency: text('currency').notNull().default('USD'),
  type: text('type', { enum: ['employee', 'dependent'] }).notNull(),
  validFrom: text('valid_from').notNull(),
  validTo: text('valid_to'), // nullable - null means unlimited
  createdDate: text('created_date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// Discount table - discount rules
export const discounts = sqliteTable('discounts', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull(),
  percentage: real('percentage').notNull(),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
  createdDate: text('created_date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// BenefitCostAccepted table - relationship between Employee/Dependent and BenefitCost with temporal validity
export const benefitCostsAccepted = sqliteTable('benefit_costs_accepted', {
  id: text('id').primaryKey(),
  employeeId: text('employee_id')
    .notNull()
    .references(() => employees.id, { onDelete: 'cascade' }),
  benefitCostId: text('benefit_cost_id')
    .notNull()
    .references(() => benefitCosts.id, { onDelete: 'cascade' }),
  validFrom: text('valid_from').notNull(),
  validTo: text('valid_to'), // nullable - null means unlimited
  discountPercentage: real('discount_percentage').notNull().default(0), // 0-100, calculated discount
  acceptedAt: text('accepted_at')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  createdDate: text('created_date')
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

// Type definitions for TypeScript
export type Employee = typeof employees.$inferSelect;
export type NewEmployee = typeof employees.$inferInsert;
export type Dependent = typeof dependents.$inferSelect;
export type NewDependent = typeof dependents.$inferInsert;
export type BenefitCost = typeof benefitCosts.$inferSelect;
export type NewBenefitCost = typeof benefitCosts.$inferInsert;
export type Discount = typeof discounts.$inferSelect;
export type NewDiscount = typeof discounts.$inferInsert;
export type BenefitCostAccepted = typeof benefitCostsAccepted.$inferSelect;
export type NewBenefitCostAccepted = typeof benefitCostsAccepted.$inferInsert;

// Relationships
export const employeesRelations = relations(employees, ({ many }) => ({
  dependents: many(dependents),
  benefitCostsAccepted: many(benefitCostsAccepted),
}));

export const dependentsRelations = relations(dependents, ({ one }) => ({
  employee: one(employees, {
    fields: [dependents.employeeId],
    references: [employees.id],
  }),
}));

export const benefitCostsAcceptedRelations = relations(
  benefitCostsAccepted,
  ({ one }) => ({
    employee: one(employees, {
      fields: [benefitCostsAccepted.employeeId],
      references: [employees.id],
    }),
    benefitCost: one(benefitCosts, {
      fields: [benefitCostsAccepted.benefitCostId],
      references: [benefitCosts.id],
    }),
  }),
);

// Indexes for better performance
export const employeesIndexes = {
  emailIdx: sqliteTable('employees_email_idx', {
    email: text('email').notNull(),
  }),
};

export const dependentsIndexes = {
  employeeIdIdx: sqliteTable('dependents_employee_id_idx', {
    employeeId: text('employee_id').notNull(),
  }),
};

export const benefitCostsIndexes = {
  typeIdx: sqliteTable('benefit_costs_type_idx', {
    type: text('type').notNull(),
  }),
};

export const discountsIndexes = {
  codeIdx: sqliteTable('discounts_code_idx', {
    code: text('code').notNull(),
  }),
  activeIdx: sqliteTable('discounts_active_idx', {
    active: integer('active', { mode: 'boolean' }).notNull(),
  }),
};

export const benefitCostsAcceptedIndexes = {
  employeeIdIdx: sqliteTable('benefit_costs_accepted_employee_id_idx', {
    employeeId: text('employee_id').notNull(),
  }),
  benefitCostIdIdx: sqliteTable('benefit_costs_accepted_benefit_cost_id_idx', {
    benefitCostId: text('benefit_cost_id').notNull(),
  }),
  validFromIdx: sqliteTable('benefit_costs_accepted_valid_from_idx', {
    validFrom: text('valid_from').notNull(),
  }),
};
