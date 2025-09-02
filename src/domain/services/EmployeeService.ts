import { Database } from '../../db/db';
import { BenefitCost, Dependent, Employee } from '../entities';
import { EmployeeCreate, EmployeeDetail, EmployeeInfo } from '../viewmodels';
import { BenefitCostService } from './BenefitCostService';
import { BenefitsCalculationService } from './BenefitsCalculationService';
import { DiscountService } from './DiscountService';

export class EmployeeService {
  private discountService: DiscountService;
  private benefitsCalculationService: BenefitsCalculationService;
  private benefitCostService: BenefitCostService;

  constructor(private db: Database = db) {
    this.discountService = new DiscountService();
    this.benefitsCalculationService = new BenefitsCalculationService();
    this.benefitCostService = new BenefitCostService(db);
  }

  async createEmployee(data: EmployeeCreate): Promise<Employee> {
    // Generate ID
    const employeeId = this.generateId();

    // Get current default benefit costs
    const defaults = await this.benefitCostService.getDefaults();

    // Use current employee benefit cost or create default if none exists
    const employeeBenefitCost = defaults.employee
      ? new BenefitCost(
          defaults.employee.id,
          defaults.employee.amount,
          defaults.employee.currency,
          defaults.employee.type,
          new Date(defaults.employee.validFrom),
          defaults.employee.validTo
            ? new Date(defaults.employee.validTo)
            : undefined,
        )
      : new BenefitCost(
          this.generateId(),
          1000, // $1000 per year fallback
          'USD',
          'employee',
          new Date(),
        );

    // Calculate discount based on business rules
    // TODO: Use discountPercentage when implementing BenefitCostAccepted persistence
    // const discountPercentage = this.discountService.calculateDiscountPercentage(
    //   data.firstName,
    // );

    // Create Employee entity
    const employee = new Employee(
      employeeId,
      data.firstName,
      data.lastName,
      data.email,
      employeeBenefitCost,
      data.paychecksPerYear,
      data.payRate,
      new Date(),
    );

    // Create BenefitCostAccepted with calculated discount
    // TODO: Save BenefitCostAccepted to database when implementing persistence
    // const benefitCostAccepted = new BenefitCostAccepted(
    //   this.generateId(),
    //   employeeId,
    //   employeeBenefitCost.id,
    //   new Date(),
    //   null, // platí dodnes
    //   discountPercentage, // spočítaná sleva
    // );

    // Add dependents if provided
    if (data.dependents && data.dependents.length > 0) {
      for (const dependentData of data.dependents) {
        // Use current dependent benefit cost or create default if none exists
        const dependentBenefitCost = defaults.dependent
          ? new BenefitCost(
              defaults.dependent.id,
              defaults.dependent.amount,
              defaults.dependent.currency,
              defaults.dependent.type,
              new Date(defaults.dependent.validFrom),
              defaults.dependent.validTo
                ? new Date(defaults.dependent.validTo)
                : undefined,
            )
          : new BenefitCost(
              this.generateId(),
              500, // $500 per year fallback
              'USD',
              'dependent',
              new Date(),
            );

        const dependent = new Dependent(
          this.generateId(),
          dependentData.firstName,
          dependentData.lastName,
          dependentBenefitCost,
          employeeId,
          new Date(),
        );

        employee.addDependent(dependent);
      }
    }

    // TODO: Save all entities to database
    // await this.save(employee);
    // await this.saveBenefitCostAccepted(benefitCostAccepted);
    // await this.saveDependents(employee.dependents);

    return employee;
  }

  async findById(_id: string): Promise<Employee | null> {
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

  async save(_employee: Employee): Promise<void> {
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
    const { employees } = await import('../../db/schema');
    const { eq } = await import('drizzle-orm');

    await this.db.delete(employees).where(eq(employees.id, id));
  }

  async findByEmail(_email: string): Promise<Employee | null> {
    // TODO: Implement with Drizzle ORM
    // const row = await this.db.query.employees.findFirst({
    //   where: eq(employees.email, email),
    //   with: { dependents: true }
    // });
    // return row ? this.mapRowToEmployee(row) : null;
    throw new Error('Not implemented yet');
  }

  async addDependent(
    _employeeId: string,
    _dependent: Dependent,
  ): Promise<void> {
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
    _employeeId: string,
    _dependentId: string,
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
          typeof row.createdDate === 'string'
            ? row.createdDate
            : (row.createdDate as Date).toISOString(),
        dependents: row.dependents.map(
          (dep: {
            id: string;
            firstName: string;
            lastName: string;
            createdDate: Date | string;
          }) => ({
            id: dep.id,
            firstName: dep.firstName,
            lastName: dep.lastName,
            createdAt:
              typeof dep.createdDate === 'string'
                ? dep.createdDate
                : (dep.createdDate as Date).toISOString(),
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

  private mapRowToEmployee(_row: unknown): Employee {
    // TODO: Implement mapping from database row to Employee entity
    throw new Error('Not implemented yet');
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
