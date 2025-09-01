'use server';

import { CONSTANTS } from '../../constants';
import { seedDatabase } from '../../db/seed';

type State = { ok?: boolean; errors?: Record<string, string> };

const {
  setupWizard: {
    minimumEmployees,
    maximumDependents,
    minimumDependents,
    maximumEmployees,
    formNames,
  },
} = CONSTANTS;

export async function setupDatabase(
  prev: State,
  formData: FormData,
): Promise<State> {
  console.log(formData);

  const employees = Number(formData.get(formNames.employees) ?? 0);
  const dependents = Number(formData.get(formNames.dependents) ?? 0);
  const employeeBenefitsCost = Number(
    formData.get(formNames.employeeBenefitsCost) ?? 0,
  );
  const dependentBenefitsCost = Number(
    formData.get(formNames.dependentBenefitsCost) ?? 0,
  );
  const defaultDiscountPercentage = Number(
    formData.get(formNames.defaultDiscountPercentage) ?? 0,
  );
  const paycheckValue = Number(formData.get(formNames.paycheckValue) ?? 0);
  const paychecksAmountPerYear = Number(
    formData.get(formNames.paychecksAmountPerYear) ?? 0,
  );

  const errors: Record<string, string> = {};
  if (employees < minimumEmployees) errors.employees = 'Employees is required';
  if (employees > maximumEmployees)
    errors.employees = `For more than ${maximumEmployees} employees, buy the PRO version ;)`;
  if (!dependents || dependents < minimumDependents)
    errors.dependents = 'Dependents is required';
  if (dependents > maximumDependents)
    errors.dependents = `Dependents cannot be greater than ${maximumDependents}`;

  if (!employeeBenefitsCost)
    errors.employeeBenefitsCost = 'Employee Benefits Cost is required';
  if (!dependentBenefitsCost)
    errors.dependentBenefitsCost = 'Dependent Benefits Cost is required';
  if (!defaultDiscountPercentage)
    errors.defaultDiscountPercentage =
      'Default Discount Percentage is required';
  if (defaultDiscountPercentage < 0 || defaultDiscountPercentage > 100)
    errors.defaultDiscountPercentage =
      'Discount percentage must be between 0 and 100';
  if (!paycheckValue) errors.paycheckValue = 'Paycheck Value is required';
  if (!paychecksAmountPerYear)
    errors.paychecksAmountPerYear = 'Paychecks Amount Per Year is required';

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  try {
    // Seed database with form data
    const setupData = {
      paycheckValue,
      paychecksAmountPerYear,
      employeeBenefitsCost,
      dependentBenefitsCost,
      defaultDiscountPercentage,
      employees,
      dependents,
    };

    console.log('🌱 Seeding database with:', setupData);
    const result = await seedDatabase(setupData);
    console.log('✅ Database seeded successfully:', result);

    return { ok: true };
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    return {
      ok: false,
      errors: {
        database: 'Failed to seed database. Please try again.',
      },
    };
  }
}
