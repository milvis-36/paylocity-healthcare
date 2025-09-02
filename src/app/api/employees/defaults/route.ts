import { DefaultValuesService } from '@/domain/services';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const defaultValuesService = new DefaultValuesService();
    const defaults = await defaultValuesService.getEmploymentDefaults();

    return NextResponse.json(defaults);
  } catch (error) {
    console.error('Error fetching default values:', error);
    return NextResponse.json(
      {
        message: 'Failed to fetch default values',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
