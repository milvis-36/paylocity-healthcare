export type EmployeeDetail = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  paychecksPerYear: number;
  payRate: number;
  createdDate: string;
  dependents: DependentDetail[];
  benefitsCost: BenefitsCostDetail;
  discountPercentage: number;
};

export type DependentDetail = {
  id: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  discountPercentage: number;
  isNew?: boolean;
};

export type BenefitsCostDetail = {
  employeeCost: number;
  dependentCosts: number;
  yearlyCost: number;
  costPerPaycheck: number;
  discountApplied: number;
};
