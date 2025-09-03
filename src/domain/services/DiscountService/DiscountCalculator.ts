import { nameStartsWithA } from './discounts/nameStartsWithA';
import {
  DiscountConfiguration,
  DiscountContext,
  DiscountStrategy,
  DiscountStrategyFunction,
  IDiscount,
} from './types';

const sumDiscounts: DiscountStrategyFunction = (acc, curr) => acc + curr;

const maxDiscount: DiscountStrategyFunction = (acc, curr) =>
  Math.max(acc, curr);

export class DiscountCalculator {
  private _discounts: IDiscount[] = [nameStartsWithA];
  private _discountStrategyFunction: DiscountStrategyFunction;
  private _discountConfigurations: DiscountConfiguration[];

  constructor(
    private options?: Partial<{
      discountStrategy: DiscountStrategy;
      discounts: DiscountConfiguration[];
    }>,
  ) {
    this._discountStrategyFunction =
      this.options?.discountStrategy === 'sum' ? sumDiscounts : maxDiscount;
    this._discountConfigurations = this.options?.discounts ?? [];
  }

  calculateDiscountPercentage(context: DiscountContext): number {
    const discountsCodes = this._discounts.reduce<string[]>((acc, discount) => {
      if (discount.canApply(context)) {
        acc.push(discount.discountCode);
      }
      return acc;
    }, []);

    const discounts = this._discountConfigurations.filter((discount) =>
      discountsCodes.includes(discount.code),
    );

    const discountPercentage = discounts.reduce<number>(
      (acc, discount) =>
        this._discountStrategyFunction(acc, discount.percentage),
      0,
    );

    if (discountPercentage > 100 || discountPercentage < 0) {
      throw new Error('Discount is out of range 0-100');
    }

    return discountPercentage;
  }
}
