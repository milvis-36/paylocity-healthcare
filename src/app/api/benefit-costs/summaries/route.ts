// import { db } from '@/db';
// import { BenefitCostService } from '@/domain/services/BenefitCostService';
// import { NextRequest, NextResponse } from 'next/server';

// const benefitCostService = new BenefitCostService(db);

// export async function GET(request: NextRequest) {
//   try {
//     const result = await benefitCostService.getSummaries();
//     return NextResponse.json(result);
//   } catch (error) {
//     console.error('Error fetching benefit cost summaries:', error);
//     return NextResponse.json(
//       { error: 'Failed to fetch benefit cost summaries' },
//       { status: 500 },
//     );
//   }
// }
