import { BenefitCost, Discount } from '../entities';

export class SettingsService {
  private discounts: Discount[] = [];
  private benefitCosts: BenefitCost[] = [];

  constructor() {
    this.initializeDefaultData();
  }

  // Discount Management
  async getAllDiscounts(): Promise<Discount[]> {
    return [...this.discounts];
  }

  async getActiveDiscounts(): Promise<Discount[]> {
    return this.discounts.filter((discount) => discount.isActive());
  }

  async getDiscountById(id: string): Promise<Discount | null> {
    return this.discounts.find((d) => d.id === id) || null;
  }

  async createDiscount(data: {
    code: string;
    description: string;
    percentage: number;
  }): Promise<Discount> {
    // Validate business rules
    this.validateDiscountData(data);

    const discount = new Discount(
      this.generateId(),
      data.code,
      data.description,
      data.percentage,
      true, // active by default
      new Date(),
    );

    this.discounts.push(discount);
    return discount;
  }

  async updateDiscount(
    id: string,
    updates: Partial<Discount>,
  ): Promise<Discount | null> {
    const index = this.discounts.findIndex((d) => d.id === id);
    if (index === -1) return null;

    const existing = this.discounts[index];
    const updated = new Discount(
      existing.id,
      updates.code || existing.code,
      updates.description || existing.description,
      updates.percentage || existing.percentage,
      updates.active !== undefined ? updates.active : existing.active,
      existing.createdDate,
    );

    this.discounts[index] = updated;
    return updated;
  }

  async toggleDiscountActive(id: string): Promise<Discount | null> {
    const discount = await this.getDiscountById(id);
    if (!discount) return null;

    return await this.updateDiscount(id, { active: !discount.active });
  }

  async deleteDiscount(id: string): Promise<boolean> {
    const index = this.discounts.findIndex((d) => d.id === id);
    if (index === -1) return false;

    this.discounts.splice(index, 1);
    return true;
  }

  // Benefit Cost Management
  async getAllBenefitCosts(): Promise<BenefitCost[]> {
    return [...this.benefitCosts];
  }

  async getBenefitCostById(id: string): Promise<BenefitCost | null> {
    return this.benefitCosts.find((b) => b.id === id) || null;
  }

  async getBenefitCostByType(
    type: 'employee' | 'dependent',
  ): Promise<BenefitCost | null> {
    return this.benefitCosts.find((b) => b.type === type) || null;
  }

  async createBenefitCost(data: {
    amount: number;
    currency: string;
    type: 'employee' | 'dependent';
  }): Promise<BenefitCost> {
    // Validate business rules
    this.validateBenefitCostData(data);

    const benefitCost = new BenefitCost(
      this.generateId(),
      data.amount,
      data.currency,
      data.type,
      new Date(),
    );

    this.benefitCosts.push(benefitCost);
    return benefitCost;
  }

  async updateBenefitCost(
    id: string,
    updates: {
      amount: number;
      currency: string;
      type: 'employee' | 'dependent';
    },
  ): Promise<BenefitCost> {
    // Instead of updating, create a new version and end the current one
    const existing = await this.getBenefitCostById(id);
    if (!existing) {
      throw new Error('Benefit cost not found');
    }

    const today = new Date();

    // End the current version
    const endedVersion = new BenefitCost(
      existing.id,
      existing.amount,
      existing.currency,
      existing.type,
      existing.validFrom,
      today, // End today
    );

    // Create new version
    const newVersion = new BenefitCost(
      this.generateId(),
      updates.amount,
      updates.currency,
      updates.type,
      today, // Start today
      undefined, // No end date
    );

    // Replace the old version and add new one
    const index = this.benefitCosts.findIndex((b) => b.id === id);
    if (index !== -1) {
      this.benefitCosts[index] = endedVersion;
    }
    this.benefitCosts.push(newVersion);

    return newVersion;
  }

  async deleteBenefitCost(id: string): Promise<boolean> {
    const index = this.benefitCosts.findIndex((b) => b.id === id);
    if (index === -1) return false;

    this.benefitCosts.splice(index, 1);
    return true;
  }

  async getBenefitCostHistory(
    type: 'employee' | 'dependent',
  ): Promise<BenefitCost[]> {
    return this.benefitCosts
      .filter((b) => b.type === type)
      .sort((a, b) => b.validFrom.getTime() - a.validFrom.getTime()); // Newest first
  }

  async getCurrentBenefitCost(
    type: 'employee' | 'dependent',
  ): Promise<BenefitCost | null> {
    const now = new Date();
    return (
      this.benefitCosts.find((b) => b.type === type && b.isActive()) || null
    );
  }

  // Business Logic
  async getCurrentEmployeeBenefitCost(): Promise<number> {
    const employeeCost = await this.getCurrentBenefitCost('employee');
    return employeeCost?.amount || 1000; // Default fallback
  }

  async getCurrentDependentBenefitCost(): Promise<number> {
    const dependentCost = await this.getCurrentBenefitCost('dependent');
    return dependentCost?.amount || 500; // Default fallback
  }

  async getActiveDiscountsForDate(date: Date): Promise<Discount[]> {
    return this.discounts.filter(
      (discount) => discount.isActive() && discount.isValidForDate(date),
    );
  }

  // Validation
  private validateDiscountData(data: {
    code: string;
    description: string;
    percentage: number;
  }): void {
    if (!data.code?.trim()) {
      throw new Error('Discount code is required');
    }
    if (!data.description?.trim()) {
      throw new Error('Discount description is required');
    }
    if (data.percentage < 0 || data.percentage > 100) {
      throw new Error('Discount percentage must be between 0 and 100');
    }

    // Check for duplicate codes
    if (this.discounts.some((d) => d.code === data.code)) {
      throw new Error('Discount code already exists');
    }
  }

  private validateBenefitCostData(data: {
    amount: number;
    currency: string;
    type: 'employee' | 'dependent';
  }): void {
    if (!data.amount || data.amount <= 0) {
      throw new Error('Benefit cost amount must be positive');
    }
    if (!data.currency?.trim()) {
      throw new Error('Currency is required');
    }
    if (!['employee', 'dependent'].includes(data.type)) {
      throw new Error('Invalid benefit cost type');
    }

    // Check for duplicate types
    if (this.benefitCosts.some((b) => b.type === data.type)) {
      throw new Error(`Benefit cost for type '${data.type}' already exists`);
    }
  }

  // Utility
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private initializeDefaultData(): void {
    // Initialize with default discounts
    this.discounts = [
      new Discount(
        '1',
        'NAME_STARTS_WITH_A',
        '10% sleva pro jména začínající na A',
        10,
        true,
        new Date('2024-01-01'),
      ),
    ];

    // Initialize with default benefit costs
    this.benefitCosts = [
      new BenefitCost('1', 1000, 'USD', 'employee', new Date('2024-01-01')),
      new BenefitCost('2', 500, 'USD', 'dependent', new Date('2024-01-01')),
    ];
  }
}
