import { Database, discounts as discountsTable } from '@/db';
import { Discount } from '@/domain/entities';
import { DiscountUpdate } from '@/domain/viewmodels/DiscountUpdate';
import { DiscountViewModel } from '@/domain/viewmodels/DiscountViewModel';
import { eq } from 'drizzle-orm';
import { DiscountCalculator } from './DiscountCalculator';
import { DiscountContext, DiscountStrategy } from './types';

interface CachedDiscounts {
  data: Array<Discount>;
  timestamp: number;
}

const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export class DiscountService {
  private _discountsCache: CachedDiscounts | null = null;
  private _cacheTtlMs: number;
  private _discountStrategy: DiscountStrategy;

  constructor(
    private db: Database,
    private options?: Partial<{
      discountStrategy: DiscountStrategy;
      cacheTtlMs: number;
    }>,
  ) {
    this._cacheTtlMs = this.options?.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;
    this._discountStrategy = this.options?.discountStrategy ?? 'sum';
  }

  private isCacheValid(): boolean {
    if (!this._discountsCache) return false;
    return Date.now() - this._discountsCache.timestamp < this._cacheTtlMs;
  }

  private async loadDiscountsFromDb(
    activeOnly = true,
  ): Promise<CachedDiscounts['data']> {
    const discounts = await this.db.query.discounts.findMany({
      where: activeOnly ? eq(discountsTable.active, true) : undefined,
    });

    return discounts.map(
      (discount) =>
        new Discount(
          discount.id,
          discount.code,
          discount.description,
          discount.percentage,
          discount.active,
          new Date(discount.createdDate),
        ),
    );
  }

  private async getCachedDiscounts(): Promise<Discount[]> {
    if (!this.isCacheValid()) {
      const data = await this.loadDiscountsFromDb();
      this._discountsCache = {
        data,
        timestamp: Date.now(),
      };
    }
    return this._discountsCache!.data;
  }

  async getAll(): Promise<DiscountViewModel[]> {
    const discounts = await this.loadDiscountsFromDb(false);

    return discounts.map<DiscountViewModel>((discount) => ({
      id: discount.id,
      code: discount.code,
      description: discount.description,
      percentage: discount.percentage,
      active: discount.active,
      createdDate: discount.createdDate.toISOString(),
    }));
  }

  async calculateDiscountPercentage(context: DiscountContext): Promise<number> {
    const allDiscounts = await this.getCachedDiscounts();
    const discountCalculator = new DiscountCalculator({
      discounts: allDiscounts,
      discountStrategy: this._discountStrategy,
    });

    return discountCalculator.calculateDiscountPercentage(context);
  }

  async updateDiscount(update: DiscountUpdate): Promise<Discount> {
    if (update.percentage !== undefined) {
      if (update.percentage < 0 || update.percentage > 100) {
        throw new Error('Discount percentage must be between 0 and 100');
      }
    }

    const discount = await this.db.query.discounts.findFirst({
      where: eq(discountsTable.id, update.id),
    });

    if (!discount) {
      throw new Error('Discount not found');
    }

    await this.db
      .update(discountsTable)
      .set({
        percentage: update.percentage,
        active: update.active,
      })
      .where(eq(discountsTable.id, update.id));

    // Invalidate cache to force reload on next access
    this._discountsCache = null;

    // Return updated discount
    const updatedDiscount = await this.db.query.discounts.findFirst({
      where: eq(discountsTable.id, update.id),
    });

    if (!updatedDiscount) {
      throw new Error('Discount not found after update');
    }

    return new Discount(
      updatedDiscount.id,
      updatedDiscount.code,
      updatedDiscount.description,
      updatedDiscount.percentage,
      updatedDiscount.active,
      new Date(updatedDiscount.createdDate),
    );
  }
}
