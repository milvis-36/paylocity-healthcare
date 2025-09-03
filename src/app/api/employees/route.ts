import { db } from '@/db/db';
import { EmployeeCreateSchema } from '@/domain/schemas/employeeSchemas';
import { EmployeeService } from '@/domain/services';
import { NextRequest, NextResponse } from 'next/server';
import { EmailValidationError } from '../../../domain/errors/ValidationError';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json();

    // Validate with Zod schema
    const validationResult = EmployeeCreateSchema.safeParse(rawBody);

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      return NextResponse.json(
        {
          message: 'Validation failed',
          errors,
        },
        { status: 400 },
      );
    }

    const body = validationResult.data;

    const employeeService = new EmployeeService(db);
    const employee = await employeeService.createEmployee(body);

    return NextResponse.json(
      {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        payRate: employee.payRate,
        paychecksPerYear: employee.paychecksPerYear,
        createdDate: employee.createdDate,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof EmailValidationError) {
      return NextResponse.json(
        {
          message: 'Email already exists',
          error: error.message,
          code: error.code,
        },
        { status: 400 },
      );
    }

    console.error('Error creating employee:', error);
    return NextResponse.json(
      {
        message: 'Failed to create employee',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
