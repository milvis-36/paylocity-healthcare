import { desc, isNull } from 'drizzle-orm';
import { Database } from '../../db/db';
import { benefitCosts } from '../../db/schema';
import { BenefitCost as BenefitCostEntity } from '../entities';
import { BenefitCostCreate } from '../viewmodels/BenefitCostViewModels';
import { DateTimeService } from './DateTimeService';
import { generateId } from './utils';

export class BenefitCostService {
  private dateTimeService: DateTimeService;

  constructor(private db: Database) {
    this.dateTimeService = new DateTimeService();
  }

  async getAll(): Promise<BenefitCostEntity[]> {
    const rows = await this.db.query.benefitCosts.findMany({
      orderBy: (benefitCosts, { desc }) => [desc(benefitCosts.validFrom)],
    });

    return rows.map<BenefitCostEntity>(
      (row) =>
        new BenefitCostEntity(
          row.id,
          row.employeeCost,
          row.dependentCost,
          row.currency,
          new Date(row.createdDate),
          new Date(row.validFrom),
          row.validTo ? new Date(row.validTo) : undefined,
        ),
    );
  }

  /**
   * Create new benefit cost
   */
  async create(data: BenefitCostCreate): Promise<BenefitCostEntity> {
    const { nowDate: now, nowIso } = this.dateTimeService.getNow();

    const newBenefitCost = new BenefitCostEntity(
      generateId(),
      data.employeeCost,
      data.dependentCost,
      'USD',
      now,
      now,
      undefined,
    );

    await this.db
      .update(benefitCosts)
      .set({ validTo: nowIso })
      .where(isNull(benefitCosts.validTo));
    await this.db.insert(benefitCosts).values({
      ...newBenefitCost,
      createdDate: nowIso,
      validFrom: nowIso,
      validTo: null,
    });

    return newBenefitCost;
  }

  async getCurrentBenefitCosts(nowParam?: Date): Promise<BenefitCostEntity> {
    const { nowDate, nowIso } = this.dateTimeService.getNow();
    const now = nowParam ?? nowDate;

    const row = await this.db.query.benefitCosts.findFirst({
      where: (benefitCosts, { and, isNull, lte }) =>
        and((isNull(benefitCosts.validTo), lte(benefitCosts.validTo, nowIso))),
      orderBy: [desc(benefitCosts.validFrom)],
    });

    if (!row) {
      return new BenefitCostEntity(
        generateId(),
        1000,
        500,
        'USD',
        now,
        now,
        undefined,
      );
    }

    return new BenefitCostEntity(
      row.id,
      row.employeeCost,
      row.dependentCost,
      row.currency,
      new Date(row.createdDate),
      new Date(row.validFrom),
      row.validTo ? new Date(row.validTo) : undefined,
    );
  }
}
