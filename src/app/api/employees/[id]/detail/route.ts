import { db } from '@/db/db';
import { EmployeeService } from '@/domain/services';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { message: 'Employee ID is required' },
        { status: 400 },
      );
    }

    const employeeService = new EmployeeService(db);
    const employeeDetail = await employeeService.findDetailById(id);

    if (!employeeDetail) {
      return NextResponse.json(
        { message: 'Employee not found' },
        { status: 404 },
      );
    }

    return NextResponse.json(employeeDetail);
  } catch (error) {
    console.error('Error fetching employee detail:', error);
    return NextResponse.json(
      {
        message: 'Internal server error',
      },
      { status: 500 },
    );
  }
}
