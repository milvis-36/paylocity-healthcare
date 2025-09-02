import { db } from '@/db/db';
import { EmployeeService } from '@/domain/services';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Employee ID is required' },
        { status: 400 },
      );
    }

    const employeeService = new EmployeeService(db);

    // Check if employee exists before deleting
    const employeeDetail = await employeeService.findDetailById(id);
    if (!employeeDetail) {
      return NextResponse.json(
        { success: false, message: 'Employee not found' },
        { status: 404 },
      );
    }

    // Delete the employee (cascade will handle dependents and benefit costs)
    await employeeService.delete(id);

    return NextResponse.json({
      success: true,
      message: 'Employee deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to delete employee',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
