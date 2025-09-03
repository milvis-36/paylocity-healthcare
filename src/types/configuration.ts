export type SetupWizardDefaults = {
  paycheckValue: number;
  paychecksAmountPerYear: number;
  employeeBenefitsCost: number;
  dependentBenefitsCost: number;
  defaultDiscountPercentage: number;
  minimumEmployees: number;
  maximumDependents: number;
  minimumDependents: number;
  maximumEmployees: number;
  formNames: {
    paycheckValue: string;
    paychecksAmountPerYear: string;
    employeeBenefitsCost: string;
    dependentBenefitsCost: string;
    defaultDiscountPercentage: string;
    employees: string;
    dependents: string;
  };
};

export type AddEmployeeWizardDefaults = {
  paychecksPerYear: number;
  payRate: number;
};

export type Configuration = {
  setupWizard: SetupWizardDefaults;
  addEmployeeWizard: AddEmployeeWizardDefaults;
  discountCodes: {
    nameStartsWithA: string;
  };
};
