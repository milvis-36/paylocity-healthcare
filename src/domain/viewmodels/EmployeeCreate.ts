export type EmployeeCreate = {
  firstName: string;
  lastName: string;
  email: string;
  paychecksPerYear: number;
  payRate: number;
  dependents?: DependentCreate[];
};

export type DependentCreate = {
  firstName: string;
  lastName: string;
};
