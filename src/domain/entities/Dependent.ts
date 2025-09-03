import { BenefitCost } from './BenefitCost';

export class Dependent {
  constructor(
    public readonly id: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly cost: BenefitCost,
    public readonly employeeId: string,
    public readonly discountPercentage: number = 0,
    public readonly createdDate: Date = new Date(),
  ) {
    this.validateDependentData();
  }

  // Domain behavior
  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  // Validation
  private validateDependentData(): void {
    if (!this.firstName?.trim()) {
      throw new Error('Dependent must have first name');
    }
    if (!this.lastName?.trim()) {
      throw new Error('Dependent must have last name');
    }
    if (!this.employeeId?.trim()) {
      throw new Error('Dependent must have employee ID');
    }
  }
}
