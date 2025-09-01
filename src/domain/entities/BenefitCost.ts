export class BenefitCost {
  constructor(
    public readonly id: string,
    public readonly amount: number,
    public readonly currency: string,
    public readonly type: PersonType,
    public readonly validFrom: Date,
    public readonly validTo?: Date,
  ) {
    this.validateBenefitCostData();
  }

  // Domain behavior
  isEmployeeCost(): boolean {
    return this.type === 'employee';
  }

  isDependentCost(): boolean {
    return this.type === 'dependent';
  }

  getFormattedAmount(): string {
    return `${this.currency} ${this.amount.toFixed(2)}`;
  }

  isActive(): boolean {
    const now = new Date();
    if (now < this.validFrom) return false;
    if (!this.validTo) return true; // null means unlimited
    return now <= this.validTo;
  }

  // Validation
  private validateBenefitCostData(): void {
    if (this.amount < 0) {
      throw new Error('Benefit cost cannot be negative');
    }
    if (!this.currency?.trim()) {
      throw new Error('Benefit cost must have currency');
    }
    if (!['employee', 'dependent'].includes(this.type)) {
      throw new Error('Invalid person type');
    }
    if (this.validTo && this.validFrom >= this.validTo) {
      throw new Error('Valid from must be before valid to');
    }
  }
}

const PersonType = ['employee', 'dependent'] as const;
export type PersonType = (typeof PersonType)[number];
