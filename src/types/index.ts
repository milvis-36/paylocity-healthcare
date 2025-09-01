export * from './configuration';
export * from './infrastructure';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  dependents: Dependent[];
  createdAt: string;
  updatedAt: string;
}

export interface Dependent {
  id: string;
  firstName: string;
  lastName: string;
  relationship: 'spouse' | 'child' | 'other';
  employeeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface BenefitsCost {
  employeeCost: number;
  dependentCosts: number;
  totalCost: number;
  discountApplied: number;
  costPerPaycheck: number;
  yearlyCost: number;
}

export interface EmployeeWithCosts extends Employee {
  benefitsCost: BenefitsCost;
}
