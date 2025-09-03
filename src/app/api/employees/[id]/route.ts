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
        { message: 'Employee ID is required' },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { firstName, lastName, email, payRate, paychecksPerYear } = body;

    const employeeService = new EmployeeService(db);

    const existingEmployee = await employeeService.findDetailById(id);
    if (!existingEmployee) {
      return NextResponse.json(
        { message: 'Employee not found' },
        { status: 404 },
      );
    }

    const updatedEmployee = await employeeService.updateEmployee(id, {
      firstName,
      lastName,
      email,
      payRate,
      paychecksPerYear,
    });

    if (!updatedEmployee) {
      return NextResponse.json(
        { message: 'Failed to update employee' },
        { status: 500 },
      );
    }

    return NextResponse.json(updatedEmployee);
  } catch (error) {
    console.error('Error updating employee:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to update employee',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _: NextRequest,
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

    // Check if employee exists before deleting
    const employeeDetail = await employeeService.findDetailById(id);
    if (!employeeDetail) {
      return NextResponse.json(
        { message: 'Employee not found' },
        { status: 404 },
      );
    }

    // Delete the employee (cascade will handle dependents and benefit costs)
    await employeeService.delete(id);

    return NextResponse.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    return NextResponse.json(
      {
        message: 'Failed to delete employee',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
