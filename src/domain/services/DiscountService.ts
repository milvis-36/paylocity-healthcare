export class DiscountService {
  /**
   * Calculates discount percentage based on business rules
   * @param firstName Employee's first name
   * @returns Discount percentage (0-100)
   */
  calculateDiscountPercentage(firstName: string): number {
    if (!firstName || typeof firstName !== 'string') {
      return 0;
    }

    const normalizedName = firstName.trim().toLowerCase();

    // Business rule: 10% discount for names starting with "A"
    if (normalizedName.startsWith('a')) {
      return 10;
    }

    // Business rule: 5% discount for names starting with vowels (a, e, i, o, u)
    if (/^[aeiou]/.test(normalizedName)) {
      return 5;
    }

    // Business rule: 2% discount for names longer than 6 characters
    if (normalizedName.length > 6) {
      return 2;
    }

    return 0;
  }

  /**
   * Calculates final price after applying discount
   * @param baseAmount Original amount
   * @param discountPercentage Discount percentage (0-100)
   * @returns Final amount after discount
   */
  calculateDiscountedAmount(
    baseAmount: number,
    discountPercentage: number,
  ): number {
    if (baseAmount < 0 || discountPercentage < 0 || discountPercentage > 100) {
      return baseAmount;
    }

    const discountMultiplier = (100 - discountPercentage) / 100;
    return baseAmount * discountMultiplier;
  }

  /**
   * Gets discount description for display purposes
   * @param discountPercentage Discount percentage
   * @returns Human-readable discount description
   */
  getDiscountDescription(discountPercentage: number): string {
    if (discountPercentage === 0) {
      return 'No discount';
    }

    if (discountPercentage === 10) {
      return '10% discount (A-name special)';
    }

    if (discountPercentage === 5) {
      return '5% discount (Vowel-name special)';
    }

    if (discountPercentage === 2) {
      return '2% discount (Long-name special)';
    }

    return `${discountPercentage}% discount`;
  }
}
