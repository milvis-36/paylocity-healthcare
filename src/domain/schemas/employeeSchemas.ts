import { z } from 'zod';

export const DependentCreateSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().min(1, 'Last name is required').trim(),
});

export const EmployeeCreateSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().min(1, 'Last name is required').trim(),
  email: z.string().email('Invalid email format').trim(),
  payRate: z.number().positive('Pay rate must be greater than 0'),
  paychecksPerYear: z
    .number()
    .positive('Paychecks per year must be greater than 0'),
  dependents: z.array(DependentCreateSchema).optional().default([]),
});

export type EmployeeCreateInput = z.input<typeof EmployeeCreateSchema>;
export type EmployeeCreateOutput = z.output<typeof EmployeeCreateSchema>;
export type DependentCreateInput = z.input<typeof DependentCreateSchema>;
export type DependentCreateOutput = z.output<typeof DependentCreateSchema>;
