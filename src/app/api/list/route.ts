import { db } from '@/db/db';
import { EmployeeService } from '@/domain/services/EmployeeService';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const employeeService = new EmployeeService(db);
    const employees = await employeeService.findAll();

    return NextResponse.json({
      data: employees,
      count: employees.length,
    });
  } catch (error) {
    console.error('Error fetching employees:', error);

    return NextResponse.json(
      {
        error: 'Failed to fetch employees',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
