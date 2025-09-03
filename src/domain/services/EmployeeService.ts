import { eq, inArray } from 'drizzle-orm';
import {
  benefitCostsAccepted,
  Database,
  dependents as dependentsTable,
  employees,
} from '../../db';
import { BenefitCostAccepted, Dependent, Employee } from '../entities';
import { EmailValidationError } from '../errors/ValidationError';
import {
  DependentDetail,
  EmployeeCreate,
  EmployeeDetail,
  EmployeeInfo,
} from '../viewmodels';
import { BenefitCostService } from './BenefitCostService';
import { costCalculator } from './CostCalculator';
import { dateTimeService } from './DateTimeService';
import { DiscountService } from './DiscountService/DiscountService';
import { generateId } from './utils';

export class EmployeeService {
  private discountService: DiscountService;
  private benefitCostService: BenefitCostService;

  constructor(private db: Database) {
    this.discountService = new DiscountService(db);
    this.benefitCostService = new BenefitCostService(db);
  }

  async createEmployee(data: EmployeeCreate): Promise<Employee> {
    const employeeId = generateId();
    const { nowDate: now } = dateTimeService.getNow();

    const isEmailUnique = await this.db.query.employees.findFirst({
      where: eq(employees.email, data.email),
    });
    if (isEmailUnique) {
      throw new EmailValidationError(data.email);
    }

    const currentCosts = await this.benefitCostService.getCurrentBenefitCosts(
      now,
    );

    const employeeDiscountPercentage =
      await this.discountService.calculateDiscountPercentage(data);

    const employee = new Employee(
      employeeId,
      data.firstName,
      data.lastName,
      data.email,
      currentCosts,
      data.paychecksPerYear,
      data.payRate,
      employeeDiscountPercentage,
      now,
    );

    const benefitCostAccepted = new BenefitCostAccepted(
      generateId(),
      employeeId,
      currentCosts.id,
      now,
      null,
    );

    if (data?.dependents?.length) {
      for (const dependentData of data.dependents) {
        const dependentDiscountPercentage =
          await this.discountService.calculateDiscountPercentage(dependentData);

        const dependent = new Dependent(
          generateId(),
          dependentData.firstName,
          dependentData.lastName,
          currentCosts,
          employeeId,
          dependentDiscountPercentage,
          now,
        );

        employee.addDependent(dependent);
      }
    }

    await this.save(employee);
    await this.saveDependents([...employee.dependents]);
    await this.saveBenefitCostAccepted(benefitCostAccepted);

    return employee;
  }

  async findAll(): Promise<EmployeeInfo[]> {
    const { nowIso } = dateTimeService.getNow();
    const rows = await this.db.query.employees.findMany({
      with: {
        dependents: {
          columns: {
            id: true,
            discountPercentage: true,
          },
        },
        benefitCostsAccepted: {
          where(fields, operators) {
            return operators.and(
              operators.lte(fields.validFrom, nowIso),
              operators.or(
                operators.isNull(fields.validTo),
                operators.gte(fields.validTo, nowIso),
              ),
            );
          },
          with: {
            benefitCost: {
              columns: {
                employeeCost: true,
                dependentCost: true,
                currency: true,
              },
            },
          },
        },
      },
      orderBy: (employees, { desc }) => [desc(employees.createdDate)],
    });

    return rows.map<EmployeeInfo>((row) => {
      const cost = row.benefitCostsAccepted.at(0)?.benefitCost;

      return {
        id: row.id,
        email: row.email,
        firstName: row.firstName,
        lastName: row.lastName,
        paychecksPerYear: row.paychecksPerYear,
        payRate: row.payRate,
        dependentsCount: row.dependents.length,
        totalBenefitsCost: costCalculator.calculateTotalEmployeeCost({
          cost: cost?.employeeCost ?? 0,
          dependentCost: cost?.dependentCost ?? 0,
          dependents: row.dependents,
          discountPercentage: row.discountPercentage,
          paychecksPerYear: row.paychecksPerYear,
        }).totalCost,
      };
    });
  }

  async save(employee: Employee): Promise<void> {
    await this.db.insert(employees).values({
      id: employee.id,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      paychecksPerYear: employee.paychecksPerYear,
      payRate: employee.payRate,
      discountPercentage: employee.discountPercentage,
      createdDate: employee.createdDate.toISOString(),
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(employees).where(eq(employees.id, id));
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
              discountPercentage: true,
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
                  employeeCost: true,
                  dependentCost: true,
                  currency: true,
                },
              },
            },
          },
        },
      });
      const cost = row?.benefitCostsAccepted.at(0)?.benefitCost;

      if (!row || !cost) {
        return null;
      }

      const { employeeCost, dependentCost } = cost;

      // const employeeCost = costCalculator.calculateEmployeeCost({
      //   cost: row.benefitCostsAccepted.at(0)?.benefitCost.employeeCost,
      //   discountPercentage: row.discountPercentage,
      // });

      // const dependentsCosts = costCalculator.calculateDependentCost({
      //   dependentCost:
      //     row.benefitCostsAccepted.at(0)?.benefitCost.dependentCost,
      //   dependents: row.dependents,
      // });

      const totalCosts = costCalculator.calculateTotalEmployeeCost({
        cost: employeeCost,
        dependentCost,
        dependents: row.dependents,
        discountPercentage: row.discountPercentage,
        paychecksPerYear: row.paychecksPerYear,
      });

      // // Calculate discount applied
      // const discountApplied =
      //   employeeDiscount > 0
      //     ? (EMPLOYEE_YEARLY_COST * employeeDiscount) / 100
      //     : 0;

      return {
        id: row.id,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        paychecksPerYear: row.paychecksPerYear,
        payRate: row.payRate,
        discountPercentage: row.discountPercentage,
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
            discountPercentage: number;
          }) => ({
            id: dep.id,
            firstName: dep.firstName,
            lastName: dep.lastName,
            createdAt:
              typeof dep.createdDate === 'string'
                ? dep.createdDate
                : (dep.createdDate as Date).toISOString(),
            discountPercentage: dep.discountPercentage,
          }),
        ),
        benefitsCost: {
          employeeCost,
          dependentCosts: dependentCost,
          yearlyCost: totalCosts.totalCost,
          costPerPaycheck: totalCosts.costPerPaycheck,
          discountApplied:
            row.discountPercentage ||
            row.dependents.reduce(
              (acc, dep) => acc + dep.discountPercentage,
              0,
            ),
        },
      };
    } catch (error) {
      console.error('Error finding employee detail:', error);
      return null;
    }
  }

  async saveDependents(dependents: Dependent[]): Promise<void> {
    if (dependents.length === 0) return;

    const dependentValues = dependents.map((dependent) => ({
      id: dependent.id,
      firstName: dependent.firstName,
      lastName: dependent.lastName,
      employeeId: dependent.employeeId,
      discountPercentage: dependent.discountPercentage,
      createdDate: dependent.createdDate.toISOString(),
    }));

    await this.db.insert(dependentsTable).values(dependentValues);
  }

  private async saveBenefitCostAccepted(
    benefitCostAccepted: BenefitCostAccepted,
  ): Promise<void> {
    await this.db.insert(benefitCostsAccepted).values({
      id: benefitCostAccepted.id,
      employeeId: benefitCostAccepted.employeeId,
      benefitCostId: benefitCostAccepted.benefitCostId,
      validFrom: benefitCostAccepted.validFrom.toISOString(),
      validTo: benefitCostAccepted.validTo?.toISOString() || null,
      acceptedAt: benefitCostAccepted.acceptedAt.toISOString(),
      createdDate: benefitCostAccepted.createdDate.toISOString(),
    });
  }

  async updateDependents(
    employeeId: Employee['id'],
    dependentsData: DependentDetail[],
  ): Promise<void> {
    const { nowDate: now } = dateTimeService.getNow();
    const currentCosts = await this.benefitCostService.getCurrentBenefitCosts(
      now,
    );

    // Get existing dependents
    const existingDependents = await this.db.query.dependents.findMany({
      where: eq(dependentsTable.employeeId, employeeId),
      columns: {
        id: true,
        firstName: true,
        lastName: true,
        discountPercentage: true,
        createdDate: true,
      },
    });

    const existingIds = new Set(existingDependents.map((dep) => dep.id));
    const newIds = new Set(
      dependentsData
        .map((dep) => dep.id)
        .filter((id) => !id.startsWith('temp-')),
    );

    // Find dependents to delete (exist in DB but not in new data)
    const toDelete = existingDependents.filter((dep) => !newIds.has(dep.id));

    // Find dependents to update (exist in both DB and new data)
    const toUpdate = dependentsData.filter(
      (dep) => !dep.id.startsWith('temp-') && existingIds.has(dep.id),
    );

    // Find dependents to create (new IDs or temp IDs)
    const toCreate = dependentsData.filter(
      (dep) => dep.id.startsWith('temp-') || !existingIds.has(dep.id),
    );

    // Delete removed dependents
    if (toDelete.length > 0) {
      const deleteIds = toDelete.map((dep) => dep.id);
      await this.db
        .delete(dependentsTable)
        .where(inArray(dependentsTable.id, deleteIds));
    }

    // Update existing dependents
    for (const dependentData of toUpdate) {
      const dependentDiscountPercentage =
        await this.discountService.calculateDiscountPercentage(dependentData);

      await this.db
        .update(dependentsTable)
        .set({
          firstName: dependentData.firstName,
          lastName: dependentData.lastName,
          discountPercentage: dependentDiscountPercentage,
        })
        .where(eq(dependentsTable.id, dependentData.id));
    }

    // Create new dependents
    if (toCreate.length > 0) {
      const newDependents: Dependent[] = [];

      for (const dependentData of toCreate) {
        const dependentDiscountPercentage =
          await this.discountService.calculateDiscountPercentage(dependentData);

        const dependent = new Dependent(
          dependentData.id.startsWith('temp-')
            ? generateId()
            : dependentData.id,
          dependentData.firstName,
          dependentData.lastName,
          currentCosts,
          employeeId,
          dependentDiscountPercentage,
          new Date(dependentData.createdAt),
        );

        newDependents.push(dependent);
      }

      await this.saveDependents(newDependents);
    }
  }

  async updateEmployee(
    id: Employee['id'],
    updates: {
      firstName?: string;
      lastName?: string;
      email?: string;
      payRate?: number;
      paychecksPerYear?: number;
    },
  ): Promise<Employee | null> {
    const existing = await this.findDetailById(id);
    if (!existing) return null;

    // Get the current benefit costs to create a proper Employee object
    const { nowDate: now } = dateTimeService.getNow();
    const currentCosts = await this.benefitCostService.getCurrentBenefitCosts(
      now,
    );

    const updated = new Employee(
      id,
      updates.firstName || existing.firstName,
      updates.lastName || existing.lastName,
      updates.email || existing.email,
      currentCosts,
      updates.paychecksPerYear || existing.paychecksPerYear,
      updates.payRate || existing.payRate,
      existing.discountPercentage,
      new Date(existing.createdDate),
    );

    await this.db
      .update(employees)
      .set({
        firstName: updated.firstName,
        lastName: updated.lastName,
        email: updated.email,
        paychecksPerYear: updated.paychecksPerYear,
        payRate: updated.payRate,
      })
      .where(eq(employees.id, id));

    return updated;
  }
}
