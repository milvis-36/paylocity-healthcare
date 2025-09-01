export class Discount {
  constructor(
    public readonly id: string,
    public readonly code: string, // např. "NAME_STARTS_WITH_A", "LOYALTY_10"
    public readonly description: string, // např. "10% sleva pro jména začínající na A"
    public readonly percentage: number, // hodnota slevy v procentech (0-100)
    public readonly active: boolean = true, // lze vypnout/vypnout
    public readonly createdDate: Date = new Date(),
  ) {
    this.validateDiscount();
  }

  // Domain behavior
  isCurrentlyValid(): boolean {
    return this.active;
  }

  isValidForDate(date: Date): boolean {
    return this.active;
  }

  isExpired(): boolean {
    return false; // Discounts are always current
  }

  isFuture(): boolean {
    return false; // Discounts are always current
  }

  isActive(): boolean {
    return this.active;
  }

  getFormattedPercentage(): string {
    return `${this.percentage}%`;
  }

  getFormattedDescription(): string {
    return `${this.description} (${this.getFormattedPercentage()})`;
  }

  getValidityPeriod(): { from: Date; to: Date | null } {
    return {
      from: new Date(), // Always current
      to: null, // Always unlimited
    };
  }

  // Management methods
  deactivate(): Discount {
    return new Discount(
      this.id,
      this.code,
      this.description,
      this.percentage,
      false, // deaktivováno
      this.createdDate,
    );
  }

  extendValidity(newValidTo: Date): Discount {
    // Discounts are always current, no need to extend validity
    return this;
  }

  // Validation
  private validateDiscount(): void {
    if (!this.id?.trim()) {
      throw new Error('Discount must have ID');
    }
    if (!this.code?.trim()) {
      throw new Error('Discount must have code');
    }
    if (!this.description?.trim()) {
      throw new Error('Discount must have description');
    }
    if (this.percentage < 0 || this.percentage > 100) {
      throw new Error('Discount percentage must be between 0 and 100');
    }
  }
}
