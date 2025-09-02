import { BenefitCostService } from '@/domain/services/BenefitCostService';
import { BenefitCostUpdate } from '@/domain/viewmodels/BenefitCostViewModels';
import { NextRequest, NextResponse } from 'next/server';

const benefitCostService = new BenefitCostService();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const result = await benefitCostService.getById(params.id);

    if (!result) {
      return NextResponse.json(
        { error: 'Benefit cost not found' },
        { status: 404 },
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching benefit cost:', error);
    return NextResponse.json(
      { error: 'Failed to fetch benefit cost' },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const data: BenefitCostUpdate = await request.json();

    // Validate amount if provided
    if (data.amount !== undefined && data.amount < 0) {
      return NextResponse.json(
        { error: 'Amount cannot be negative' },
        { status: 400 },
      );
    }

    const result = await benefitCostService.update(params.id, data);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error updating benefit cost:', error);

    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }

    return NextResponse.json(
      { error: 'Failed to update benefit cost' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { searchParams } = new URL(request.url);
    const validTo = searchParams.get('validTo');

    const invalidateDate = validTo ? new Date(validTo) : undefined;

    await benefitCostService.invalidate(params.id, invalidateDate);

    return NextResponse.json({
      message: 'Benefit cost invalidated successfully',
    });
  } catch (error) {
    console.error('Error invalidating benefit cost:', error);
    return NextResponse.json(
      { error: 'Failed to invalidate benefit cost' },
      { status: 500 },
    );
  }
}
