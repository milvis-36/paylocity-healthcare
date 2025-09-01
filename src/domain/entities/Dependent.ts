import { BenefitCost } from './BenefitCost';

export class Dependent {
  constructor(
    public readonly id: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly relationship: Relationship,
    public readonly cost: BenefitCost,
    public readonly employeeId: string,
    public readonly createdDate: Date = new Date(),
  ) {
    this.validateDependentData();
  }

  // Domain behavior
  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  isSpouse(): boolean {
    return this.relationship === 'spouse';
  }

  isChild(): boolean {
    return this.relationship === 'child';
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

export type Relationship = 'spouse' | 'child' | 'other';
