import { Dependent, Employee } from '../entities';

export class BenefitsCalculationService {
  // Business constants from PRD
  private readonly EMPLOYEE_YEARLY_COST = 1000;
  private readonly DEPENDENT_YEARLY_COST = 500;
  private readonly PAYCHECKS_PER_YEAR = 26;
  private readonly PAYCHECK_AMOUNT = 2000;
  private readonly DISCOUNT_PERCENTAGE = 10; // 10% for names starting with "A"

  calculateEmployeeBenefitsCost(employee: Employee): number {
    let cost = this.EMPLOYEE_YEARLY_COST;

    // Apply discount if name starts with "A"
    if (this.shouldApplyDiscount(employee.firstName)) {
      cost = this.applyDiscount(cost, this.DISCOUNT_PERCENTAGE);
    }

    return cost;
  }

  calculateDependentBenefitsCost(dependents: Dependent[]): number {
    return dependents.reduce((total, dependent) => {
      let cost = this.DEPENDENT_YEARLY_COST;

      // Apply discount if name starts with "A"
      if (this.shouldApplyDiscount(dependent.firstName)) {
        cost = this.applyDiscount(cost, this.DISCOUNT_PERCENTAGE);
      }

      return total + cost;
    }, 0);
  }

  calculateTotalBenefitsCost(employee: Employee): number {
    const employeeCost = this.calculateEmployeeBenefitsCost(employee);
    const dependentsCost = this.calculateDependentBenefitsCost(
      employee.dependents,
    );
    return employeeCost + dependentsCost;
  }

  calculatePerPaycheckCost(employee: Employee): number {
    const yearlyCost = this.calculateTotalBenefitsCost(employee);
    return yearlyCost / this.PAYCHECKS_PER_YEAR;
  }

  calculateYearlyTakeHome(employee: Employee): number {
    const totalPay = this.PAYCHECK_AMOUNT * this.PAYCHECKS_PER_YEAR;
    const benefitsCost = this.calculateTotalBenefitsCost(employee);
    return totalPay - benefitsCost;
  }

  getBenefitsBreakdown(employee: Employee): BenefitsBreakdown {
    const employeeCost = this.calculateEmployeeBenefitsCost(employee);
    const dependentsCost = this.calculateDependentBenefitsCost(
      employee.dependents,
    );
    const totalCost = employeeCost + dependentsCost;
    const perPaycheckCost = totalCost / this.PAYCHECKS_PER_YEAR;

    return {
      employee: {
        baseCost: this.EMPLOYEE_YEARLY_COST,
        discount: this.shouldApplyDiscount(employee.firstName)
          ? this.DISCOUNT_PERCENTAGE
          : 0,
        finalCost: employeeCost,
      },
      dependents: employee.dependents.map((dep) => ({
        id: dep.id,
        name: dep.getFullName(),
        relationship: dep.relationship,
        baseCost: this.DEPENDENT_YEARLY_COST,
        discount: this.shouldApplyDiscount(dep.firstName)
          ? this.DISCOUNT_PERCENTAGE
          : 0,
        finalCost: this.calculateDependentBenefitsCost([dep]),
      })),
      total: {
        yearlyCost: totalCost,
        perPaycheckCost,
        yearlyTakeHome: this.calculateYearlyTakeHome(employee),
      },
    };
  }

  private shouldApplyDiscount(name: string): boolean {
    return name.trim().toLowerCase().startsWith('a');
  }

  private applyDiscount(cost: number, percentage: number): number {
    return cost * (1 - percentage / 100);
  }
}

export interface BenefitsBreakdown {
  employee: {
    baseCost: number;
    discount: number;
    finalCost: number;
  };
  dependents: Array<{
    id: string;
    name: string;
    relationship: string;
    baseCost: number;
    discount: number;
    finalCost: number;
  }>;
  total: {
    yearlyCost: number;
    perPaycheckCost: number;
    yearlyTakeHome: number;
  };
}
