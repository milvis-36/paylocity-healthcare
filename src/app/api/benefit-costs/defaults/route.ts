import { BenefitCostService } from '@/domain/services/BenefitCostService';
import { NextRequest, NextResponse } from 'next/server';

const benefitCostService = new BenefitCostService();

export async function GET(request: NextRequest) {
  try {
    const result = await benefitCostService.getCurrentBenefitCosts();
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching default benefit costs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch default benefit costs' },
      { status: 500 },
    );
  }
}
