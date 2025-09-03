export class BenefitCost {
  constructor(
    public readonly id: string,
    public readonly employeeCost: number,
    public readonly dependentCost: number,
    public readonly currency: string,
    public readonly createdDate: Date,
    public readonly validFrom: Date,
    public readonly validTo?: Date,
  ) {
    this.validateBenefitCostData();
  }

  // Domain behavior
  getEmployeeCost(): number {
    return this.employeeCost;
  }

  getDependentCost(): number {
    return this.dependentCost;
  }

  getCostForType(type: 'employee' | 'dependent'): number {
    return type === 'employee' ? this.employeeCost : this.dependentCost;
  }

  getFormattedEmployeeCost(): string {
    return `${this.currency} ${this.employeeCost.toFixed(2)}`;
  }

  getFormattedDependentCost(): string {
    return `${this.currency} ${this.dependentCost.toFixed(2)}`;
  }

  getFormattedAmount(): string {
    return `Employee: ${this.getFormattedEmployeeCost()}, Dependent: ${this.getFormattedDependentCost()}`;
  }

  isActive(): boolean {
    const now = new Date();
    if (now < this.validFrom) return false;
    if (!this.validTo) return true; // null means unlimited
    return now <= this.validTo;
  }

  // Validation
  private validateBenefitCostData(): void {
    if (this.employeeCost < 0) {
      throw new Error('Employee benefit cost cannot be negative');
    }
    if (this.dependentCost < 0) {
      throw new Error('Dependent benefit cost cannot be negative');
    }
    if (!this.currency?.trim()) {
      throw new Error('Benefit cost must have currency');
    }
    if (this.validTo && this.validFrom >= this.validTo) {
      throw new Error('Valid from must be before valid to');
    }
  }
}
