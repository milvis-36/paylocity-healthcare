export class BenefitCostAccepted {
  constructor(
    public readonly id: string,
    public readonly employeeId: string,
    public readonly benefitCostId: string,
    public readonly validFrom: Date,
    public readonly validTo: Date | null,
    public readonly acceptedAt: Date = new Date(),
    public readonly createdDate: Date = new Date(),
  ) {
    this.validateBenefitCostAccepted();
  }

  // Domain behavior
  isCurrentlyValid(): boolean {
    const now = new Date();
    return this.isValidForDate(now);
  }

  isValidForDate(date: Date): boolean {
    return (
      date >= this.validFrom && (this.validTo === null || date <= this.validTo)
    );
  }

  isExpired(): boolean {
    return this.validTo !== null && new Date() > this.validTo;
  }

  isFuture(): boolean {
    return new Date() < this.validFrom;
  }

  getValidityPeriod(): { from: Date; to: Date | null } {
    return {
      from: this.validFrom,
      to: this.validTo,
    };
  }

  // Business logic
  overlapsWith(other: BenefitCostAccepted): boolean {
    if (
      this.employeeId !== other.employeeId ||
      this.benefitCostId !== other.benefitCostId
    ) {
      return false;
    }

    const thisFrom = this.validFrom;
    const thisTo = this.validTo || new Date(9999, 11, 31); // Far future if null
    const otherFrom = other.validFrom;
    const otherTo = other.validTo || new Date(9999, 11, 31);

    return !(thisTo < otherFrom || thisFrom > otherTo);
  }

  private validateBenefitCostAccepted(): void {
    if (!this.id?.trim()) {
      throw new Error('BenefitCostAccepted must have ID');
    }
    if (!this.employeeId?.trim()) {
      throw new Error('BenefitCostAccepted must have employee ID');
    }
    if (!this.benefitCostId?.trim()) {
      throw new Error('BenefitCostAccepted must have benefit cost ID');
    }
    if (this.validTo && this.validFrom >= this.validTo) {
      throw new Error('Valid from must be before valid to');
    }
    if (this.acceptedAt < this.validFrom) {
      throw new Error('Accepted at cannot be before valid from');
    }
  }
}
