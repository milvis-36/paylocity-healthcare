type EmplyeeCostCalculatorInput = {
  cost: number | undefined;
  discountPercentage: number;
};

type Dependent = {
  id: string;
  discountPercentage: number;
};

type DependentCostCalculatorInput = {
  dependentCost: number | undefined;
  dependents: Dependent[];
};

type TotalCostCalculatorInput = EmplyeeCostCalculatorInput &
  DependentCostCalculatorInput & {
    paychecksPerYear: number;
  };

type DependentCostsCalculatorOutput = {
  dependentsCost: {
    dependent: Dependent;
    cost: number;
  }[];
  totalDependentCosts: number;
};

export class CostCalculator {
  calculateEmployeeCost(input: EmplyeeCostCalculatorInput): number {
    if (!input.cost) {
      return 0;
    }

    return this.calculateCost(input.cost, input.discountPercentage);
  }

  calculateDependentCosts(
    input: DependentCostCalculatorInput,
  ): DependentCostsCalculatorOutput {
    const dependentCost = input.dependentCost;
    if (!dependentCost) {
      return {
        dependentsCost: [],
        totalDependentCosts: 0,
      };
    }

    const dependentsCost = input.dependents.map((dependent) => ({
      dependent,
      cost: this.calculateCost(dependentCost, dependent.discountPercentage),
    }));

    const totalDependentCosts = dependentsCost.reduce(
      (acc, item) => acc + item.cost,
      0,
    );

    return {
      dependentsCost,
      totalDependentCosts,
    };
  }

  calculateTotalEmployeeCost(input: TotalCostCalculatorInput): {
    totalCost: number;
    costPerPaycheck: number;
    employeeCost: number;
    dependentCost: number;
    dependentsCost: {
      dependent: Dependent;
      cost: number;
    }[];
  } {
    if (!input.cost || !input.dependentCost) {
      return {
        totalCost: 0,
        costPerPaycheck: 0,
        employeeCost: 0,
        dependentCost: 0,
        dependentsCost: [],
      };
    }

    const {
      cost: employeeCost,
      dependentCost,
      dependents,
      discountPercentage,
    } = input;

    const calculatedEmployeeCost = this.calculateCost(
      employeeCost,
      discountPercentage,
    );
    const calculatedDependentsCost = this.calculateDependentCosts({
      dependentCost,
      dependents,
    });
    const calculatedTotalCost =
      calculatedEmployeeCost + calculatedDependentsCost.totalDependentCosts;

    return {
      totalCost: calculatedTotalCost,
      employeeCost: calculatedEmployeeCost,
      dependentCost: calculatedDependentsCost.totalDependentCosts,
      dependentsCost: calculatedDependentsCost.dependentsCost,
      costPerPaycheck: Math.ceil(calculatedTotalCost / input.paychecksPerYear),
    };
  }

  private calculateCost(cost: number, discountPercentage: number): number {
    return cost * (1 - discountPercentage / 100);
  }
}

export const costCalculator = new CostCalculator();
