import { desc, eq } from 'drizzle-orm';
import { Database } from '../../db/db';
import { benefitCosts, type BenefitCost } from '../../db/schema';
import {
  BenefitCostCreate,
  BenefitCostCurrent,
  BenefitCostHistorical,
  BenefitCostSummary,
  BenefitCostUpdate,
  BenefitCostWithUsage,
} from '../viewmodels/BenefitCostViewModels';
import { DateTimeService } from './DateTimeService';

export class BenefitCostService {
  private dateTimeService: DateTimeService;

  constructor(private db: Database = db) {
    this.dateTimeService = new DateTimeService();
  }

  /**
   * Get current active benefit costs
   */
  async getCurrentAll(): Promise<BenefitCostCurrent[]> {
    const today = this.dateTimeService.getNowISO();

    const rows = await this.db.query.benefitCosts.findMany({
      where: (benefitCosts, { and, or, isNull, gte, lte }) =>
        and(
          lte(benefitCosts.validFrom, today),
          or(isNull(benefitCosts.validTo), gte(benefitCosts.validTo, today)),
        ),
      orderBy: [desc(benefitCosts.validFrom)],
    });

    return rows.map(this.mapToBenefitCostCurrent);
  }

  /**
   * Get historical benefit costs (all versions including inactive)
   */
  async getHistoricalAll(): Promise<BenefitCostHistorical[]> {
    const rows = await this.db.query.benefitCosts.findMany({
      orderBy: [desc(benefitCosts.validFrom), desc(benefitCosts.createdDate)],
    });

    return rows.map(this.mapToBenefitCostHistorical);
  }

  /**
   * Get benefit cost by ID
   */
  async getById(id: string): Promise<BenefitCostCurrent | null> {
    const row = await this.db.query.benefitCosts.findFirst({
      where: (benefitCosts, { eq }) => eq(benefitCosts.id, id),
    });

    return row ? this.mapToBenefitCostCurrent(row) : null;
  }

  /**
   * Create new benefit cost
   */
  async create(data: BenefitCostCreate): Promise<BenefitCostCurrent> {
    const id = this.generateId();
    const now = this.dateTimeService.getNowISO();

    const newBenefitCost = {
      id,
      employeeCost: data.employeeCost,
      dependentCost: data.dependentCost,
      currency: data.currency,
      validFrom: data.validFrom.toISOString(),
      validTo: data.validTo?.toISOString() || null,
      createdDate: now,
    };

    await this.db.insert(benefitCosts).values(newBenefitCost);

    return this.mapToBenefitCostCurrent(newBenefitCost);
  }

  /**
   * Update existing benefit cost by invalidating current and creating new version
   */
  async update(
    id: string,
    data: BenefitCostUpdate,
  ): Promise<BenefitCostCurrent> {
    const existing = await this.db.query.benefitCosts.findFirst({
      where: (benefitCosts, { eq }) => eq(benefitCosts.id, id),
    });

    if (!existing) {
      throw new Error(`Benefit cost with id ${id} not found`);
    }

    // Invalidate current version
    const invalidateDate = this.dateTimeService.getNowISO();
    await this.db
      .update(benefitCosts)
      .set({ validTo: invalidateDate })
      .where(eq(benefitCosts.id, id));

    // Create new version
    const newId = this.generateId();
    const newBenefitCost = {
      id: newId,
      employeeCost: data.employeeCost ?? existing.employeeCost,
      dependentCost: data.dependentCost ?? existing.dependentCost,
      currency: data.currency ?? existing.currency,
      validFrom: data.validFrom?.toISOString() ?? invalidateDate,
      validTo: data.validTo?.toISOString() || null,
      createdDate: invalidateDate,
    };

    await this.db.insert(benefitCosts).values(newBenefitCost);

    return this.mapToBenefitCostCurrent(newBenefitCost);
  }

  /**
   * Invalidate benefit cost (soft delete)
   */
  async invalidate(id: string, validTo?: Date): Promise<void> {
    const invalidateDate = validTo
      ? validTo.toISOString()
      : this.dateTimeService.getNowISO();

    await this.db
      .update(benefitCosts)
      .set({ validTo: invalidateDate })
      .where(eq(benefitCosts.id, id));
  }

  /**
   * Get benefit cost summary with usage statistics
   */
  async getWithUsage(): Promise<BenefitCostWithUsage[]> {
    const currentCosts = await this.getCurrentAll();

    const result = await Promise.all(
      currentCosts.map(async (cost) => {
        // Get usage statistics from benefitCostsAccepted table
        const usageStats = await this.db.query.benefitCostsAccepted.findMany({
          where: (benefitCostsAccepted, { eq, and, or, isNull, gte, lte }) =>
            and(
              eq(benefitCostsAccepted.benefitCostId, cost.id),
              lte(
                benefitCostsAccepted.validFrom,
                this.dateTimeService.getNowISO(),
              ),
              or(
                isNull(benefitCostsAccepted.validTo),
                gte(
                  benefitCostsAccepted.validTo,
                  this.dateTimeService.getNowISO(),
                ),
              ),
            ),
          with: {
            employee: {
              columns: {
                id: true,
              },
            },
          },
        });

        const totalEmployees = usageStats.length;
        const totalDependents = usageStats.length; // Both employee and dependent costs are in same record

        return {
          ...cost,
          usageCount: totalEmployees,
          totalEmployees,
          totalDependents,
        };
      }),
    );

    return result;
  }

  /**
   * Get benefit cost summaries for listing
   */
  async getSummaries(): Promise<BenefitCostSummary[]> {
    const rows = await this.db.query.benefitCosts.findMany({
      orderBy: [desc(benefitCosts.validFrom)],
    });

    return rows.map(this.mapToBenefitCostSummary);
  }

  /**
   * Get default benefit costs (for new employees/dependents)
   */
  async getDefaults(): Promise<BenefitCostCurrent | null> {
    const today = this.dateTimeService.getNowISO();

    const row = await this.db.query.benefitCosts.findFirst({
      where: (benefitCosts, { and, or, isNull, gte, lte }) =>
        and(
          lte(benefitCosts.validFrom, today),
          or(isNull(benefitCosts.validTo), gte(benefitCosts.validTo, today)),
        ),
      orderBy: [desc(benefitCosts.validFrom)],
    });

    return row ? this.mapToBenefitCostCurrent(row) : null;
  }

  // Private helper methods
  private mapToBenefitCostCurrent(row: BenefitCost): BenefitCostCurrent {
    const validFrom = new Date(row.validFrom);
    const validTo = row.validTo ? new Date(row.validTo) : null;

    const isActive = this.dateTimeService.isActive(validFrom, validTo);

    return {
      id: row.id,
      employeeCost: row.employeeCost,
      dependentCost: row.dependentCost,
      currency: row.currency,
      validFrom: row.validFrom,
      validTo: row.validTo || undefined,
      isActive,
      formattedEmployeeCost: `${row.currency} ${row.employeeCost.toFixed(2)}`,
      formattedDependentCost: `${row.currency} ${row.dependentCost.toFixed(2)}`,
      formattedAmount: `Employee: ${row.currency} ${row.employeeCost.toFixed(
        2,
      )}, Dependent: ${row.currency} ${row.dependentCost.toFixed(2)}`,
    };
  }

  private mapToBenefitCostHistorical(row: BenefitCost): BenefitCostHistorical {
    const validFrom = new Date(row.validFrom);
    const validTo = row.validTo ? new Date(row.validTo) : null;

    const isActive = this.dateTimeService.isActive(validFrom, validTo);

    return {
      id: row.id,
      employeeCost: row.employeeCost,
      dependentCost: row.dependentCost,
      currency: row.currency,
      validFrom: row.validFrom,
      validTo: row.validTo || undefined,
      isActive,
      formattedEmployeeCost: `${row.currency} ${row.employeeCost.toFixed(2)}`,
      formattedDependentCost: `${row.currency} ${row.dependentCost.toFixed(2)}`,
      formattedAmount: `Employee: ${row.currency} ${row.employeeCost.toFixed(
        2,
      )}, Dependent: ${row.currency} ${row.dependentCost.toFixed(2)}`,
      createdDate: row.createdDate,
    };
  }

  private mapToBenefitCostSummary(row: BenefitCost): BenefitCostSummary {
    const validFrom = new Date(row.validFrom);
    const validTo = row.validTo ? new Date(row.validTo) : null;

    const isActive = this.dateTimeService.isActive(validFrom, validTo);

    return {
      id: row.id,
      employeeCost: row.employeeCost,
      dependentCost: row.dependentCost,
      currency: row.currency,
      validFrom: row.validFrom,
      validTo: row.validTo || undefined,
      isActive,
      formattedEmployeeCost: `${row.currency} ${row.employeeCost.toFixed(2)}`,
      formattedDependentCost: `${row.currency} ${row.dependentCost.toFixed(2)}`,
      formattedAmount: `Employee: ${row.currency} ${row.employeeCost.toFixed(
        2,
      )}, Dependent: ${row.currency} ${row.dependentCost.toFixed(2)}`,
      createdDate: row.createdDate,
    };
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
