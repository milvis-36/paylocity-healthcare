export interface BenefitBase {
  baseCost: number;
  discountPercentage: number;
}

export interface PersonBase {
  firstName: string;
  lastName: string;
  email: string;
}

export type DiscountPercentage = number;
