import { db } from '@/db';
import { BenefitCost } from '@/domain/entities';
import { BenefitCostService } from '@/domain/services/BenefitCostService';
import { BenefitCostCreate } from '@/domain/viewmodels/BenefitCostViewModels';
import { NextRequest, NextResponse } from 'next/server';

const benefitCostService = new BenefitCostService(db);

export async function GET() {
  try {
    const result: BenefitCost[] = await benefitCostService.getAll();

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

    const result = await benefitCostService.create(data);

    //TODO: validace v entitě
    // // Validate required fields
    // if (!data.employeeCost && !data.dependentCost) {
    //   return NextResponse.json(
    //     {
    //       error:
    //         'Missing required fields: employeeCost or dependentCost, currency, validFrom',
    //     },
    //     { status: 400 },
    //   );
    // }

    // Validate amounts
    // if (data.employeeCost < 0 || data.dependentCost < 0) {
    //   return NextResponse.json(
    //     { error: 'Costs cannot be negative' },
    //     { status: 400 },
    //   );
    // }

    // const result = await benefitCostService.createOrUpdate(data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating benefit cost:', error);
    return NextResponse.json(
      { error: 'Failed to create benefit cost' },
      { status: 500 },
    );
  }
}
