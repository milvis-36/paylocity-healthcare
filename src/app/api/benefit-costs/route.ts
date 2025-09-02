import { BenefitCostService } from '@/domain/services/BenefitCostService';
import { BenefitCostCreate } from '@/domain/viewmodels/BenefitCostViewModels';
import { NextRequest, NextResponse } from 'next/server';

const benefitCostService = new BenefitCostService();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const historical = searchParams.get('historical') === 'true';
    const withUsage = searchParams.get('withUsage') === 'true';

    let result;

    if (withUsage) {
      result = await benefitCostService.getWithUsage();
    } else if (historical) {
      result = await benefitCostService.getHistoricalAll();
    } else {
      result = await benefitCostService.getCurrentAll();
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching benefit costs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch benefit costs' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data: BenefitCostCreate = await request.json();

    // Validate required fields
    if (!data.employeeCost && !data.dependentCost || !data.currency || !data.validFrom) {
      return NextResponse.json(
        { error: 'Missing required fields: employeeCost or dependentCost, currency, validFrom' },
        { status: 400 },
      );
    }

    // Validate amounts
    if (data.employeeCost < 0 || data.dependentCost < 0) {
      return NextResponse.json(
        { error: 'Costs cannot be negative' },
        { status: 400 },
      );
    }

    const result = await benefitCostService.create(data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating benefit cost:', error);
    return NextResponse.json(
      { error: 'Failed to create benefit cost' },
      { status: 500 },
    );
  }
}
