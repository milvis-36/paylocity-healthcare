import { db } from '@/db';
import { DiscountService } from '@/domain/services/DiscountService/DiscountService';
import { DiscountViewModel } from '@/domain/viewmodels/DiscountViewModel';
import { NextResponse } from 'next/server';

const discountService = new DiscountService(db);

export async function GET() {
  try {
    const result: DiscountViewModel[] = await discountService.getAll();

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching discounts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch discounts' },
      { status: 500 },
    );
  }
}
