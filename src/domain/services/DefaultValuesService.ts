import { CONSTANTS } from '../../constants';

export interface EmploymentDefaults {
  paychecksPerYear: number;
  payRate: number;
}

export class DefaultValuesService {
  async getEmploymentDefaults(): Promise<EmploymentDefaults> {
    return {
      paychecksPerYear: CONSTANTS.addEmployeeWizard.paychecksPerYear,
      payRate: CONSTANTS.addEmployeeWizard.payRate,
    };
  }
}
