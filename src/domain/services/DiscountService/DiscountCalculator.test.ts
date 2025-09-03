/* eslint-disable @typescript-eslint/no-explicit-any */
import { CONSTANTS } from '@/constants';
import { DiscountCalculator } from './DiscountCalculator';

describe('DiscountCalculator', () => {
  let calculator: DiscountCalculator;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should use max discount strategy by default', () => {
      calculator = new DiscountCalculator();
      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });
      expect(result).toBe(0); // No discounts configured, so 0
    });
  });

  describe('calculateDiscountPercentage', () => {
    beforeEach(() => {
      calculator = new DiscountCalculator();
    });

    it('should return 0 when no discounts apply', () => {
      const result = calculator.calculateDiscountPercentage({
        firstName: 'Bob',
      });

      expect(result).toBe(0);
    });

    it('should return 0 when no discount configurations are provided', () => {
      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice', // This would normally trigger nameStartsWithA discount
      });

      expect(result).toBe(0);
    });

    it('should calculate discount with nameStartsWithA discount', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBe(10);
    });

    it('should not apply nameStartsWithA discount for names not starting with A', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Bob',
      });

      expect(result).toBe(0);
    });

    it('should apply nameStartsWithA discount for names starting with lowercase a', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'alice',
      });

      expect(result).toBe(10);
    });

    it('should apply nameStartsWithA discount for names with leading spaces', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: '  Alice',
      });

      expect(result).toBe(10);
    });

    it('should use max strategy when multiple discounts apply', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10 },
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 15 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBe(15); // Max of 10 and 15
    });

    it('should use sum strategy when specified', () => {
      calculator = new DiscountCalculator({
        discountStrategy: 'sum',
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10 },
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 5 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBe(15); // 10 + 5 = 15
    });

    it('should throw error when discount percentage is greater than 100', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 150 },
        ],
      });

      expect(() => {
        calculator.calculateDiscountPercentage({
          firstName: 'Alice',
        });
      }).toThrow('Discount is out of range 0-100');
    });

    it('should handle edge case with 0% discount', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 0 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBe(0);
    });

    it('should handle edge case with 100% discount', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 100 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBe(100);
    });

    it('should handle decimal discount percentages', () => {
      calculator = new DiscountCalculator({
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 12.5 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBe(12.5);
    });

    it('should handle sum strategy with decimal percentages', () => {
      calculator = new DiscountCalculator({
        discountStrategy: 'sum',
        discounts: [
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 10.5 },
          { code: CONSTANTS.discountCodes.nameStartsWithA, percentage: 7.25 },
        ],
      });

      const result = calculator.calculateDiscountPercentage({
        firstName: 'Alice',
      });

      expect(result).toBeCloseTo(17.75, 2); // 10.5 + 7.25 = 17.75
    });
  });
});
