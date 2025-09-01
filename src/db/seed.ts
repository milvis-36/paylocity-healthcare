import { faker } from '@faker-js/faker';
import { v4 as uuidv4 } from 'uuid';
import { DiscountService } from '../domain/services/DiscountService';
import { dbStatus } from './dbStatus';
import { db } from './index';
import {
  benefitCosts,
  benefitCostsAccepted,
  dependents,
  discounts,
  employees,
} from './schema';
import { SetupData } from './types';

// Generate random employee data
function generateEmployee(setupData: SetupData) {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    id: uuidv4(),
    firstName,
    lastName,
    email: faker.internet.email({ firstName, lastName }),
    payRate: setupData.paycheckValue, // Použij hodnotu z formuláře
    paychecksPerYear: setupData.paychecksAmountPerYear, // Použij hodnotu z formuláře
    createdDate: faker.date.past().toISOString(),
  };
}

// Generate random dependent data
function generateDependent(employeeId: string, setupData: SetupData) {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    id: uuidv4(),
    firstName,
    lastName,
    relationship: faker.helpers.arrayElement([
      'spouse',
      'child',
      'other',
    ] as const),
    employeeId,
    createdDate: faker.date.past().toISOString(),
  };
}

// Generate benefit cost data
function generateBenefitCost(
  type: 'employee' | 'dependent',
  setupData: SetupData,
) {
  return {
    id: uuidv4(),
    amount:
      type === 'employee'
        ? setupData.employeeBenefitsCost
        : setupData.dependentBenefitsCost,
    currency: 'USD',
    type,
    createdDate: new Date().toISOString(),
  };
}

// Generate discount data
function generateDiscount(setupData: SetupData) {
  return {
    id: uuidv4(),
    code: 'NAME_STARTS_WITH_A',
    description: `${setupData.defaultDiscountPercentage}% sleva pro jména začínající na A`,
    percentage: setupData.defaultDiscountPercentage,
    validFrom: new Date('2024-01-01').toISOString(),
    validTo: null, // platí dodnes
    active: true,
    createdDate: new Date().toISOString(),
  };
}

// Generate benefit cost accepted data
function generateBenefitCostAccepted(
  employeeId: string,
  benefitCostId: string,
  setupData: SetupData,
) {
  const firstName = faker.person.firstName();
  const discountService = new DiscountService();
  const discountPercentage =
    discountService.calculateDiscountPercentage(firstName);

  return {
    id: uuidv4(),
    employeeId,
    benefitCostId,
    validFrom: new Date().toISOString(),
    validTo: null, // platí dodnes
    discountPercentage,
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
    const employeeBenefitCost = generateBenefitCost('employee', setupData);
    const dependentBenefitCost = generateBenefitCost('dependent', setupData);

    await db.insert(benefitCosts).values(employeeBenefitCost);
    await db.insert(benefitCosts).values(dependentBenefitCost);

    console.log(
      `✅ Inserted employee benefit cost: $${employeeBenefitCost.amount}/year`,
    );
    console.log(
      `✅ Inserted dependent benefit cost: $${dependentBenefitCost.amount}/year`,
    );

    // Insert default discount
    console.log('🎯 Inserting default discount...');
    const defaultDiscount = generateDiscount(setupData);
    await db.insert(discounts).values(defaultDiscount);
    console.log(`✅ Inserted discount: ${defaultDiscount.description}`);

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
        employeeBenefitCost.id,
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
          `✅ Inserted dependent: ${dependent.firstName} ${dependent.lastName} (${dependent.relationship} of ${employee.firstName} ${employee.lastName})`,
        );

        // Create benefit cost accepted for dependent
        const dependentBenefitCostAccepted = generateBenefitCostAccepted(
          employee.id,
          dependentBenefitCost.id,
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
