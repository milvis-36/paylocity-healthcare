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
};

export type DependentDetail = {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  createdAt: string;
};

export type BenefitsCostDetail = {
  employeeCost: number;
  dependentCosts: number;
  yearlyCost: number;
  costPerPaycheck: number;
  discountApplied: number;
};
