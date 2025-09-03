import { BenefitCost } from './BenefitCost';
import { Dependent } from './Dependent';
import { PersonBase } from './base';

export class Employee implements PersonBase {
  private readonly _dependents: Dependent[] = [];

  constructor(
    public readonly id: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly email: string,
    public readonly cost: BenefitCost,
    public readonly paychecksPerYear: number,
    public readonly payRate: number,
    public readonly discountPercentage: number,
    public readonly createdDate: Date,
  ) {
    this.validateEmployeeData();
  }

  // Domain behavior
  addDependent(dependent: Dependent): void {
    this.validateDependent(dependent);
    this._dependents.push(dependent);
  }

  removeDependent(dependentId: string): void {
    const index = this._dependents.findIndex((d) => d.id === dependentId);
    if (index !== -1) {
      this._dependents.splice(index, 1);
    }
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get dependents(): readonly Dependent[] {
    return [...this._dependents];
  }

  // Validation
  private validateEmployeeData(): void {
    if (!this.firstName?.trim()) {
      throw new Error('Employee must have first name');
    }
    if (!this.lastName?.trim()) {
      throw new Error('Employee must have last name');
    }
    if (!this.email?.includes('@')) {
      throw new Error('Employee must have valid email');
    }
  }

  private validateDependent(dependent: Dependent): void {
    if (!dependent) {
      throw new Error('Dependent cannot be null');
    }
    if (this._dependents.some((d) => d.id === dependent.id)) {
      throw new Error('Dependent already exists');
    }
  }
}
