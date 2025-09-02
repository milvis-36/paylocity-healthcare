export interface EmploymentDefaults {
  paychecksPerYear: number;
  payRate: number;
}

export class DefaultValuesService {
  async getEmploymentDefaults(): Promise<EmploymentDefaults> {
    return {
      paychecksPerYear: 26, // Bi-weekly
      payRate: 2000, // $2000 per paycheck
    };
  }
}
