import { faker } from '@faker-js/faker';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { CONSTANTS } from '../constants';
import { DiscountService } from '../domain/services/DiscountService/DiscountService';
import { dbStatus } from './dbStatus';
import { db } from './index';
import {
  benefitCosts,
  benefitCostsAccepted,
  dependents,
  discounts,
  employees,
  type BenefitCost,
  type BenefitCostAccepted,
  type Dependent,
  type Discount,
  type Employee,
} from './schema';
import { SetupData } from './types';

//TODO: discount service

// Generate random employee data
function generateEmployee(setupData: SetupData): Employee {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    id: uuidv4(),
    firstName,
    lastName,
    email: faker.internet.email({ firstName, lastName }),
    payRate: setupData.paycheckValue, // Použij hodnotu z formuláře
    paychecksPerYear: setupData.paychecksAmountPerYear, // Použij hodnotu z formuláře
    discountPercentage: 0,
    createdDate: faker.date.past().toISOString(),
  };
}

// Generate random dependent data
function generateDependent(
  employeeId: string,
  _setupData: SetupData,
): Dependent {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    id: uuidv4(),
    firstName,
    lastName,
    employeeId,
    discountPercentage: 0,
    createdDate: faker.date.past().toISOString(),
  };
}

// Generate benefit cost data
function generateBenefitCost(setupData: SetupData): BenefitCost {
  return {
    id: uuidv4(),
    employeeCost: setupData.employeeBenefitsCost,
    dependentCost: setupData.dependentBenefitsCost,
    currency: 'USD',
    validFrom: new Date().toISOString(),
    validTo: null,
    createdDate: new Date().toISOString(),
  };
}

// Generate discount data
function generateDiscount(setupData: SetupData): Discount {
  return {
    id: uuidv4(),
    code: CONSTANTS.discountCodes.nameStartsWithA,
    description: `Discount for names starting with A`,
    percentage: setupData.defaultDiscountPercentage,
    active: true,
    createdDate: new Date().toISOString(),
  };
}

// Generate benefit cost accepted data
function generateBenefitCostAccepted(
  employeeId: string,
  benefitCostId: string,
  _setupData: SetupData,
): BenefitCostAccepted {
  const firstName = faker.person.firstName();
  const discountService = new DiscountService(db);
  const discountPercentage = discountService.calculateDiscountPercentage({
    firstName,
  });

  return {
    id: uuidv4(),
    employeeId,
    benefitCostId,
    validFrom: new Date().toISOString(),
    validTo: null, // platí dodnes
    acceptedAt: new Date().toISOString(),
    createdDate: new Date().toISOString(),
  };
}

// Seed function
export async function seedDatabase(setupData: SetupData) {
  try {
    console.log('🌱 Starting database seeding...');
    console.log('📊 Configuration:', setupData);

    const { employees: employeeCount, dependents: dependentCount } = setupData;

    // Insert base benefit costs
    console.log('💰 Inserting base benefit costs...');
    const benefitCost = generateBenefitCost(setupData);

    await db.insert(benefitCosts).values(benefitCost);

    console.log(
      `✅ Inserted benefit costs: Employee $${benefitCost.employeeCost}/year, Dependent $${benefitCost.dependentCost}/year`,
    );

    // Insert default discount
    if (
      (await db.query.discounts.findFirst({
        where: eq(discounts.code, CONSTANTS.discountCodes.nameStartsWithA),
      })) === null
    ) {
      const defaultDiscount = generateDiscount(setupData);
      console.log('🎯 Inserting default discount...');
      await db.insert(discounts).values(defaultDiscount);
      console.log(`✅ Inserted discount: ${defaultDiscount.description}`);
    }

    // Generate and insert employees
    const generatedEmployees = [];
    for (let i = 0; i < employeeCount; i++) {
      const employee = generateEmployee(setupData);
      await db.insert(employees).values(employee);
      generatedEmployees.push(employee);
      console.log(
        `✅ Inserted employee: ${employee.firstName} ${employee.lastName} ($${employee.payRate}/paycheck, ${employee.paychecksPerYear} paychecks/year)`,
      );

      // Create benefit cost accepted for employee
      const employeeBenefitCostAccepted = generateBenefitCostAccepted(
        employee.id,
        benefitCost.id,
        setupData,
      );
      await db.insert(benefitCostsAccepted).values(employeeBenefitCostAccepted);

      if (employeeBenefitCostAccepted.discountPercentage > 0) {
        console.log(
          `🎯 Employee ${employee.firstName} gets ${employeeBenefitCostAccepted.discountPercentage}% discount`,
        );
      }
    }

    // Generate and insert dependents
    let totalDependents = 0;
    for (const employee of generatedEmployees) {
      // Calculate how many dependents this employee should have
      const employeeDependentCount = Math.min(
        faker.number.int({ min: 0, max: dependentCount }),
        dependentCount - totalDependents,
      );

      for (let i = 0; i < employeeDependentCount; i++) {
        const dependent = generateDependent(employee.id, setupData);
        await db.insert(dependents).values(dependent);
        totalDependents++;
        console.log(
          `✅ Inserted dependent: ${dependent.firstName} ${dependent.lastName} (of ${employee.firstName} ${employee.lastName})`,
        );

        // Create benefit cost accepted for dependent
        const dependentBenefitCostAccepted = generateBenefitCostAccepted(
          employee.id,
          benefitCost.id,
          setupData,
        );
        await db
          .insert(benefitCostsAccepted)
          .values(dependentBenefitCostAccepted);

        if (dependentBenefitCostAccepted.discountPercentage > 0) {
          console.log(
            `🎯 Dependent ${dependent.firstName} gets ${dependentBenefitCostAccepted.discountPercentage}% discount`,
          );
        }
      }
    }

    console.log(`🎉 Database seeding completed successfully!`);
    console.log(
      `📈 Generated ${generatedEmployees.length} employees and ${totalDependents} dependents`,
    );
    console.log(
      `💰 Employee benefits cost: $${setupData.employeeBenefitsCost}/year`,
    );
    console.log(
      `💰 Dependent benefits cost: $${setupData.dependentBenefitsCost}/year`,
    );
    console.log(
      `🎯 Default discount: ${setupData.defaultDiscountPercentage}% for names starting with "A"`,
    );

    dbStatus.setCreated();

    return {
      employees: generatedEmployees.length,
      dependents: totalDependents,
      benefitCosts: {
        employeeCost: setupData.employeeBenefitsCost,
        dependentCost: setupData.dependentBenefitsCost,
      },
      discounts: 1, // default discount
      benefitCostsAccepted: generatedEmployees.length + totalDependents,
    };
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  // Default setup data for CLI execution
  const defaultSetupData: SetupData = {
    paycheckValue: 2000,
    paychecksAmountPerYear: 26,
    employeeBenefitsCost: 1000,
    dependentBenefitsCost: 500,
    employees: 5,
    dependents: 10,
    defaultDiscountPercentage: 10, // Added for new discount generation
  };

  seedDatabase(defaultSetupData)
    .then((result) => {
      console.log('Seed completed:', result);
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seed failed:', error);
      process.exit(1);
    });
}
