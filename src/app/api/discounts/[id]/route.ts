import { db } from '@/db';
import { DiscountService } from '@/domain/services/DiscountService/DiscountService';
import { DiscountUpdate } from '@/domain/viewmodels/DiscountUpdate';
import { NextRequest, NextResponse } from 'next/server';

const discountService = new DiscountService(db);

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const update: DiscountUpdate = await request.json();

    // Ensure the ID from params matches the update object
    const discountUpdate: DiscountUpdate = {
      ...update,
      id,
    };

    const result = await discountService.updateDiscount(discountUpdate);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Error updating discount:', error);
    return NextResponse.json(
      { error: 'Failed to update discount' },
      { status: 500 },
    );
  }
}
