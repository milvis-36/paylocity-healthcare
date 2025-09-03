import { Configuration } from './types/configuration';

export const CONSTANTS: Configuration = {
  setupWizard: {
    paycheckValue: 2000,
    paychecksAmountPerYear: 26,
    employeeBenefitsCost: 1000,
    dependentBenefitsCost: 500,
    defaultDiscountPercentage: 10,
    minimumEmployees: 0,
    maximumEmployees: 100,
    minimumDependents: 0,
    maximumDependents: 5,
    formNames: {
      paycheckValue: 'paycheckValue',
      paychecksAmountPerYear: 'paychecksAmountPerYear',
      employeeBenefitsCost: 'employeeBenefitsCost',
      dependentBenefitsCost: 'dependentBenefitsCost',
      defaultDiscountPercentage: 'defaultDiscountPercentage',
      employees: 'employees',
      dependents: 'dependents',
    },
  },
  addEmployeeWizard: {
    paychecksPerYear: 26,
    payRate: 2000,
  },
  discountCodes: {
    nameStartsWithA: 'NAME_STARTS_WITH_A',
  },
};
