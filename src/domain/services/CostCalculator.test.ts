import { CostCalculator } from './CostCalculator';

describe('CostCalculator', () => {
  let calculator: CostCalculator;

  beforeEach(() => {
    calculator = new CostCalculator();
  });

  describe('calculateEmployeeCost', () => {
    it('should return 0 when cost is undefined', () => {
      const result = calculator.calculateEmployeeCost({
        cost: undefined,
        discountPercentage: 10,
      });

      expect(result).toBe(0);
    });

    it('should calculate employee cost with discount', () => {
      const result = calculator.calculateEmployeeCost({
        cost: 1000,
        discountPercentage: 20,
      });

      expect(result).toBe(800); // 1000 * (1 - 20/100) = 800
    });

    it('should calculate employee cost with 0% discount', () => {
      const result = calculator.calculateEmployeeCost({
        cost: 1000,
        discountPercentage: 0,
      });

      expect(result).toBe(1000);
    });

    it('should calculate employee cost with 100% discount', () => {
      const result = calculator.calculateEmployeeCost({
        cost: 1000,
        discountPercentage: 100,
      });

      expect(result).toBe(0);
    });

    it('should handle decimal costs and discounts', () => {
      const result = calculator.calculateEmployeeCost({
        cost: 1234.56,
        discountPercentage: 15.5,
      });

      expect(result).toBeCloseTo(1043.2, 2); // 1234.56 * (1 - 15.5/100) = 1043.2032
    });
  });

  describe('calculateDependentCosts', () => {
    it('should return empty result when dependentCost is undefined', () => {
      const result = calculator.calculateDependentCosts({
        dependentCost: undefined,
        dependents: [
          { id: '1', discountPercentage: 10 },
          { id: '2', discountPercentage: 20 },
        ],
      });

      expect(result).toEqual({
        dependentsCost: [],
        totalDependentCosts: 0,
      });
    });

    it('should calculate costs for multiple dependents', () => {
      const dependents = [
        { id: '1', discountPercentage: 10 },
        { id: '2', discountPercentage: 20 },
        { id: '3', discountPercentage: 0 },
      ];

      const result = calculator.calculateDependentCosts({
        dependentCost: 500,
        dependents,
      });

      expect(result.dependentsCost).toHaveLength(3);
      expect(result.dependentsCost[0]).toEqual({
        dependent: dependents[0],
        cost: 450, // 500 * (1 - 10/100) = 450
      });
      expect(result.dependentsCost[1]).toEqual({
        dependent: dependents[1],
        cost: 400, // 500 * (1 - 20/100) = 400
      });
      expect(result.dependentsCost[2]).toEqual({
        dependent: dependents[2],
        cost: 500, // 500 * (1 - 0/100) = 500
      });
      expect(result.totalDependentCosts).toBe(1350); // 450 + 400 + 500
    });

    it('should handle empty dependents array', () => {
      const result = calculator.calculateDependentCosts({
        dependentCost: 500,
        dependents: [],
      });

      expect(result.dependentsCost).toEqual([]);
      expect(result.totalDependentCosts).toBe(0);
    });

    it('should handle decimal costs and discounts', () => {
      const dependents = [
        { id: '1', discountPercentage: 12.5 },
        { id: '2', discountPercentage: 7.25 },
      ];

      const result = calculator.calculateDependentCosts({
        dependentCost: 1000.5,
        dependents,
      });

      expect(result.dependentsCost[0].cost).toBeCloseTo(875.44, 2); // 1000.50 * (1 - 12.5/100)
      expect(result.dependentsCost[1].cost).toBeCloseTo(927.96, 2); // 1000.50 * (1 - 7.25/100)
      expect(result.totalDependentCosts).toBeCloseTo(1803.4, 2);
    });
  });

  describe('calculateTotalEmployeeCost', () => {
    it('should return zero values when cost is undefined', () => {
      const result = calculator.calculateTotalEmployeeCost({
        cost: undefined,
        discountPercentage: 10,
        dependentCost: 500,
        dependents: [{ id: '1', discountPercentage: 10 }],
        paychecksPerYear: 26,
      });

      expect(result).toEqual({
        totalCost: 0,
        costPerPaycheck: 0,
        employeeCost: 0,
        dependentCost: 0,
        dependentsCost: [],
      });
    });

    it('should return zero values when dependentCost is undefined', () => {
      const result = calculator.calculateTotalEmployeeCost({
        cost: 1000,
        discountPercentage: 10,
        dependentCost: undefined,
        dependents: [{ id: '1', discountPercentage: 10 }],
        paychecksPerYear: 26,
      });

      expect(result).toEqual({
        totalCost: 0,
        costPerPaycheck: 0,
        employeeCost: 0,
        dependentCost: 0,
        dependentsCost: [],
      });
    });

    it('should calculate total employee cost correctly', () => {
      const dependents = [
        { id: '1', discountPercentage: 10 },
        { id: '2', discountPercentage: 20 },
      ];

      const result = calculator.calculateTotalEmployeeCost({
        cost: 1000,
        discountPercentage: 15,
        dependentCost: 500,
        dependents,
        paychecksPerYear: 26,
      });

      // Employee cost: 1000 * (1 - 15/100) = 850
      // Dependent 1 cost: 500 * (1 - 10/100) = 450
      // Dependent 2 cost: 500 * (1 - 20/100) = 400
      // Total: 850 + 450 + 400 = 1700
      // Cost per paycheck: Math.ceil(1700 / 26) = 66

      expect(result.employeeCost).toBe(850);
      expect(result.dependentCost).toBe(850); // 450 + 400
      expect(result.totalCost).toBe(1700);
      expect(result.costPerPaycheck).toBe(66);
      expect(result.dependentsCost).toHaveLength(2);
      expect(result.dependentsCost[0].cost).toBe(450);
      expect(result.dependentsCost[1].cost).toBe(400);
    });

    it('should handle different paycheck frequencies', () => {
      const result = calculator.calculateTotalEmployeeCost({
        cost: 1000,
        discountPercentage: 0,
        dependentCost: 500,
        dependents: [{ id: '1', discountPercentage: 0 }],
        paychecksPerYear: 12, // Monthly
      });

      // Total: 1000 + 500 = 1500
      // Cost per paycheck: Math.ceil(1500 / 12) = 125

      expect(result.totalCost).toBe(1500);
      expect(result.costPerPaycheck).toBe(125);
    });

    it('should handle bi-weekly paychecks with rounding', () => {
      const result = calculator.calculateTotalEmployeeCost({
        cost: 1000,
        discountPercentage: 0,
        dependentCost: 500,
        dependents: [{ id: '1', discountPercentage: 0 }],
        paychecksPerYear: 26, // Bi-weekly
      });

      // Total: 1000 + 500 = 1500
      // Cost per paycheck: Math.ceil(1500 / 26) = 58

      expect(result.totalCost).toBe(1500);
      expect(result.costPerPaycheck).toBe(58);
    });

    it('should handle weekly paychecks', () => {
      const result = calculator.calculateTotalEmployeeCost({
        cost: 1000,
        discountPercentage: 0,
        dependentCost: 500,
        dependents: [{ id: '1', discountPercentage: 0 }],
        paychecksPerYear: 52, // Weekly
      });

      // Total: 1000 + 500 = 1500
      // Cost per paycheck: Math.ceil(1500 / 52) = 29

      expect(result.totalCost).toBe(1500);
      expect(result.costPerPaycheck).toBe(29);
    });

    it('should handle complex scenario with multiple dependents and discounts', () => {
      const dependents = [
        { id: '1', discountPercentage: 10 },
        { id: '2', discountPercentage: 15 },
        { id: '3', discountPercentage: 5 },
      ];

      const result = calculator.calculateTotalEmployeeCost({
        cost: 2000,
        discountPercentage: 20,
        dependentCost: 800,
        dependents,
        paychecksPerYear: 24, // Semi-monthly
      });

      // Employee cost: 2000 * (1 - 20/100) = 1600
      // Dependent 1 cost: 800 * (1 - 10/100) = 720
      // Dependent 2 cost: 800 * (1 - 15/100) = 680
      // Dependent 3 cost: 800 * (1 - 5/100) = 760
      // Total: 1600 + 720 + 680 + 760 = 3760
      // Cost per paycheck: Math.ceil(3760 / 24) = 157

      expect(result.employeeCost).toBe(1600);
      expect(result.dependentCost).toBe(2160); // 720 + 680 + 760
      expect(result.totalCost).toBe(3760);
      expect(result.costPerPaycheck).toBe(157);
      expect(result.dependentsCost).toHaveLength(3);
    });
  });
});
