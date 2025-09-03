export interface IDiscount {
  canApply(discountContext: DiscountContext): boolean;
  discountCode: string;
}

/**
 * Context for discount calculation.
 * Extend this interface to add more context if needed.
 */
export type DiscountContext = Readonly<{
  firstName: string;
}>;

export type DiscountConfiguration = Readonly<{
  code: string;
  percentage: number;
}>;

export type DiscountStrategy = 'sum' | 'max';

export type DiscountStrategyFunction = (acc: number, curr: number) => number;
