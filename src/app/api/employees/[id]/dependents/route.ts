import { db } from '@/db/db';
import { EmployeeService } from '@/domain/services';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Employee ID is required' },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { dependents } = body;

    if (!Array.isArray(dependents)) {
      return NextResponse.json(
        { success: false, message: 'Dependents must be an array' },
        { status: 400 },
      );
    }

    const employeeService = new EmployeeService(db);

    // Check if employee exists
    const existingEmployee = await employeeService.findDetailById(id);
    if (!existingEmployee) {
      return NextResponse.json(
        { success: false, message: 'Employee not found' },
        { status: 404 },
      );
    }

    // Update dependents
    await employeeService.updateDependents(id, dependents);

    // Return updated employee detail
    const updatedEmployee = await employeeService.findDetailById(id);

    return NextResponse.json({
      success: true,
      data: updatedEmployee,
      message: 'Dependents updated successfully',
    });
  } catch (error) {
    console.error('Error updating dependents:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update dependents',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
