export const databaseStatuses = [
  'no-file',
  'no-data',
  'needs-seed',
  'needs-migrate',
  'needs-setup',
  'ready',
  'corrupted',
] as const;

export type DatabaseStatus = (typeof databaseStatuses)[number];

export type SetupData = {
  paycheckValue: number;
  paychecksAmountPerYear: number;
  employeeBenefitsCost: number;
  dependentBenefitsCost: number;
  defaultDiscountPercentage: number;
  employees: number;
  dependents: number;
};
