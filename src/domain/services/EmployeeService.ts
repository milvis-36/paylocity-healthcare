import { Database } from '../../db/db';
import { BenefitCostAccepted, Dependent, Employee } from '../entities';
import { EmployeeDetail, EmployeeInfo } from '../viewmodels';
import { BenefitsCalculationService } from './BenefitsCalculationService';
import { DiscountService } from './DiscountService';

export class EmployeeService {
  private discountService: DiscountService;
  private benefitsCalculationService: BenefitsCalculationService;

  constructor(private db: Database = db) {
    this.discountService = new DiscountService();
    this.benefitsCalculationService = new BenefitsCalculationService();
  }

  async createEmployee(data: {
    firstName: string;
    lastName: string;
    email: string;
    cost: any; // TODO: Replace with proper BenefitCost type
    paychecksPerYear: number;
    payRate: number;
  }): Promise<Employee> {
    // Generate ID
    const employeeId = this.generateId();

    // Calculate discount based on business rules
    const discountPercentage = this.discountService.calculateDiscountPercentage(
      data.firstName,
    );

    // Create Employee entity
    const employee = new Employee(
      employeeId,
      data.firstName,
      data.lastName,
      data.email,
      data.cost,
      data.paychecksPerYear,
      data.payRate,
      new Date(),
    );

    // Create BenefitCostAccepted with calculated discount
    const benefitCostAccepted = new BenefitCostAccepted(
      this.generateId(),
      employeeId,
      data.cost.id,
      new Date(),
      null, // platí dodnes
      discountPercentage, // spočítaná sleva
    );

    // TODO: Save both entities to database
    // await this.save(employee);
    // await this.saveBenefitCostAccepted(benefitCostAccepted);

    return employee;
  }

  async findById(id: string): Promise<Employee | null> {
    // TODO: Implement with Drizzle ORM
    // const row = await this.db.query.employees.findFirst({
    //   where: eq(employees.id, id),
    //   with: { dependents: true }
    // });
    // return row ? this.mapRowToEmployee(row) : null;
    throw new Error('Not implemented yet');
  }

  async findAll(): Promise<EmployeeInfo[]> {
    const today = new Date();
    const rows = await this.db.query.employees.findMany({
      with: {
        dependents: {
          columns: {
            id: true,
          },
        },
        benefitCostsAccepted: {
          where(fields, operators) {
            return operators.and(
              operators.lte(fields.validFrom, today.toISOString()),
              operators.or(
                operators.isNull(fields.validTo),
                operators.gte(fields.validTo, today.toISOString()),
              ),
            );
          },
          with: {
            benefitCost: {
              columns: {
                amount: true,
                currency: true,
                type: true,
              },
            },
          },
          columns: {
            discountPercentage: true,
          },
        },
      },
      orderBy: (employees, { desc }) => [desc(employees.createdDate)],
    });

    return rows.map<EmployeeInfo>((row) => ({
      id: row.id,
      email: row.email,
      firstName: row.firstName,
      lastName: row.lastName,
      paychecksPerYear: row.paychecksPerYear,
      payRate: row.payRate,
      dependentsCount: row.dependents.length,
      totalBenefitsCost: row.benefitCostsAccepted.reduce((acc, item) => {
        return (
          acc +
          this.discountService.calculateDiscountedAmount(
            item.benefitCost.amount,
            item.discountPercentage,
          )
        );
      }, 0),
    }));
  }

  async save(employee: Employee): Promise<void> {
    // TODO: Implement with Drizzle ORM
    // await this.db.insert(employees).values({
    //   id: employee.id,
    //   firstName: employee.firstName,
    //   lastName: employee.lastName,
    //   email: employee.email,
    //   paychecksPerYear: employee.paychecksPerYear,
    //   payRate: employee.payRate
    // });
    throw new Error('Not implemented yet');
  }

  async delete(id: string): Promise<void> {
    // TODO: Implement with Drizzle ORM
    // await this.db.delete(employees).where(eq(employees.id, id));
    throw new Error('Not implemented yet');
  }

  async findByEmail(email: string): Promise<Employee | null> {
    // TODO: Implement with Drizzle ORM
    // const row = await this.db.query.employees.findFirst({
    //   where: eq(employees.email, email),
    //   with: { dependents: true }
    // });
    // return row ? this.mapRowToEmployee(row) : null;
    throw new Error('Not implemented yet');
  }

  async addDependent(employeeId: string, dependent: Dependent): Promise<void> {
    // TODO: Implement with Drizzle ORM
    // await this.db.insert(dependents).values({
    //   id: dependent.id,
    //   firstName: dependent.firstName,
    //   lastName: dependent.lastName,
    //   relationship: dependent.relationship,
    //   employeeId: dependent.employeeId
    // });
    throw new Error('Not implemented yet');
  }

  async removeDependent(
    employeeId: string,
    dependentId: string,
  ): Promise<void> {
    // TODO: Implement with Drizzle ORM
    // await this.db.delete(dependents).where(
    //   and(eq(dependents.id, dependentId), eq(dependents.employeeId, employeeId))
    // );
    throw new Error('Not implemented yet');
  }

  async findDetailById(id: string): Promise<EmployeeDetail | null> {
    try {
      const today = new Date();
      const row = await this.db.query.employees.findFirst({
        where: (employees, { eq }) => eq(employees.id, id),
        with: {
          dependents: {
            columns: {
              id: true,
              firstName: true,
              lastName: true,
              relationship: true,
              createdDate: true,
            },
          },
          benefitCostsAccepted: {
            where(fields, operators) {
              return operators.and(
                operators.lte(fields.validFrom, today.toISOString()),
                operators.or(
                  operators.isNull(fields.validTo),
                  operators.gte(fields.validTo, today.toISOString()),
                ),
              );
            },
            with: {
              benefitCost: {
                columns: {
                  amount: true,
                  currency: true,
                  type: true,
                },
              },
            },
            columns: {
              discountPercentage: true,
            },
          },
        },
      });

      if (!row) return null;

      // Calculate benefits costs using constants
      const EMPLOYEE_YEARLY_COST = 1000;
      const DEPENDENT_YEARLY_COST = 500;
      const PAYCHECKS_PER_YEAR = 26;

      // Calculate employee cost with discount
      let employeeCost = EMPLOYEE_YEARLY_COST;
      const employeeDiscount = this.discountService.calculateDiscountPercentage(
        row.firstName,
      );
      if (employeeDiscount > 0) {
        employeeCost = employeeCost * (1 - employeeDiscount / 100);
      }

      // Calculate dependents cost with discounts
      let dependentsCost = 0;
      row.dependents.forEach((dep: { firstName: string }) => {
        let depCost = DEPENDENT_YEARLY_COST;
        const depDiscount = this.discountService.calculateDiscountPercentage(
          dep.firstName,
        );
        if (depDiscount > 0) {
          depCost = depCost * (1 - depDiscount / 100);
        }
        dependentsCost += depCost;
      });

      const yearlyCost = employeeCost + dependentsCost;
      const costPerPaycheck = yearlyCost / PAYCHECKS_PER_YEAR;

      // Calculate discount applied
      const discountApplied =
        employeeDiscount > 0
          ? (EMPLOYEE_YEARLY_COST * employeeDiscount) / 100
          : 0;

      return {
        id: row.id,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        paychecksPerYear: row.paychecksPerYear,
        payRate: row.payRate,
        createdDate:
          row.createdDate instanceof Date
            ? row.createdDate.toISOString()
            : row.createdDate,
        dependents: row.dependents.map(
          (dep: {
            id: string;
            firstName: string;
            lastName: string;
            relationship: string;
            createdDate: Date | string;
          }) => ({
            id: dep.id,
            firstName: dep.firstName,
            lastName: dep.lastName,
            relationship: dep.relationship,
            createdAt:
              dep.createdDate instanceof Date
                ? dep.createdDate.toISOString()
                : dep.createdDate,
          }),
        ),
        benefitsCost: {
          employeeCost,
          dependentCosts: dependentsCost,
          yearlyCost,
          costPerPaycheck,
          discountApplied,
        },
      };
    } catch (error) {
      console.error('Error finding employee detail:', error);
      return null;
    }
  }

  private mapRowToEmployee(row: any): Employee {
    // TODO: Implement mapping from database row to Employee entity
    throw new Error('Not implemented yet');
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
