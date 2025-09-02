// Current active benefit cost view model
export interface BenefitCostCurrent {
  id: string;
  employeeCost: number;
  dependentCost: number;
  currency: string;
  validFrom: string;
  validTo?: string;
  isActive: boolean;
  formattedEmployeeCost: string;
  formattedDependentCost: string;
  formattedAmount: string;
}

// Historical benefit cost view model (includes all versions)
export interface BenefitCostHistorical {
  id: string;
  employeeCost: number;
  dependentCost: number;
  currency: string;
  validFrom: string;
  validTo?: string;
  isActive: boolean;
  formattedEmployeeCost: string;
  formattedDependentCost: string;
  formattedAmount: string;
  createdDate: string;
}

// Benefit cost creation/update view model
export interface BenefitCostCreate {
  employeeCost: number;
  dependentCost: number;
  currency: string;
  validFrom: Date;
  validTo?: Date;
}

// Benefit cost update view model (for changing existing costs)
export interface BenefitCostUpdate {
  id: string;
  employeeCost?: number;
  dependentCost?: number;
  currency?: string;
  validFrom?: Date;
  validTo?: Date;
}

// Benefit cost summary view model (for listing)
export interface BenefitCostSummary {
  id: string;
  employeeCost: number;
  dependentCost: number;
  currency: string;
  validFrom: string;
  validTo?: string;
  isActive: boolean;
  formattedEmployeeCost: string;
  formattedDependentCost: string;
  formattedAmount: string;
  createdDate: string;
}

// Benefit cost with usage statistics
export interface BenefitCostWithUsage extends BenefitCostCurrent {
  usageCount: number;
  totalEmployees: number;
  totalDependents: number;
}
