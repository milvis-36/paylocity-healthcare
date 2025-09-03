# Domain Model - Healthcare Benefits Application

**Last Updated**: 2024-12-19

## Core Entities

### Employee
- **Identity**: Unique ID, immutable
- **Personal Info**: First name, last name, email (unique)
- **Employment**: Pay rate ($2000 per paycheck), paychecks per year (26)
- **Benefits**: BenefitCost reference, calculated discount percentage
- **Relationships**: Collection of dependents
- **Timestamps**: Created date
- **Domain Behavior**: 
  - `addDependent(dependent: Dependent)`
  - `removeDependent(dependentId: string)`
  - `getFullName(): string`

### Dependent
- **Identity**: Unique ID, immutable
- **Personal Info**: First name, last name
- **Employee**: Reference to parent employee (cascade delete)
- **Benefits**: BenefitCost reference, calculated discount percentage
- **Timestamps**: Created date
- **Domain Behavior**:
  - `getFullName(): string`

### BenefitCost
- **Identity**: Unique ID, immutable
- **Costs**: Employee cost, dependent cost (both in USD)
- **Validity**: Valid from/to dates (temporal validity)
- **Currency**: USD (fixed)
- **Timestamps**: Created date
- **Domain Behavior**:
  - `getEmployeeCost(): number`
  - `getDependentCost(): number`
  - `getCostForType(type: 'employee' | 'dependent'): number`
  - `isActive(): boolean`
  - `getFormattedEmployeeCost(): string`
  - `getFormattedDependentCost(): string`

### Discount
- **Identity**: Unique ID, immutable
- **Code**: Unique discount code (e.g., "NAME_STARTS_WITH_A")
- **Description**: Human-readable description
- **Percentage**: Discount percentage (0-100)
- **Status**: Active/inactive flag
- **Timestamps**: Created date
- **Domain Behavior**:
  - `isCurrentlyValid(): boolean`
  - `isActive(): boolean`
  - `deactivate(): Discount`
  - `getFormattedPercentage(): string`
  - `getFormattedDescription(): string`

### BenefitCostAccepted
- **Identity**: Unique ID, immutable
- **Relationships**: Employee ID, BenefitCost ID
- **Validity**: Valid from/to dates (temporal relationship)
- **Timestamps**: Accepted at, created date
- **Domain Behavior**:
  - `isCurrentlyValid(): boolean`
  - `isValidForDate(date: Date): boolean`
  - `overlapsWith(other: BenefitCostAccepted): boolean`

## Value Objects

### Money
- **Amount**: Decimal value (number)
- **Currency**: USD (fixed for this application)
- **Operations**: Addition, subtraction, multiplication, division

### PayPeriod
- **Frequency**: Bi-weekly (26 per year)
- **Amount**: $2000 per paycheck
- **Default**: 26 paychecks per year, $2000 per paycheck

### DiscountPercentage
- **Type**: Number (0-100)
- **Validation**: Must be between 0 and 100
- **Calculation**: Applied to individual costs before aggregation

## Business Rules

### Benefits Cost Calculation
1. **Employee Cost**: $1000/year base (configurable via BenefitCost)
2. **Dependent Cost**: $500/year per dependent (configurable via BenefitCost)
3. **Discount Rules**: 
   - 10% off for names starting with "A" (case insensitive)
   - Multiple discounts can be combined (sum or max strategy)
4. **Calculation Order**:
   - Get current BenefitCost (temporal validity)
   - Calculate base costs for employee and dependents
   - Apply individual discounts per person
   - Sum total costs
   - Distribute across pay periods (26 per year)

### Temporal Validity
1. **BenefitCost**: Has validFrom/validTo dates for cost changes over time
2. **BenefitCostAccepted**: Links employee to specific BenefitCost with validity period
3. **Discount**: Always current (no temporal validity)

### Validation Rules
1. **Employee**:
   - Must have first name (non-empty string)
   - Must have last name (non-empty string)
   - Must have valid email (contains '@')
   - Email must be unique across all employees
2. **Dependent**:
   - Must have first name (non-empty string)
   - Must have last name (non-empty string)
   - Must have valid employee ID reference
   - Cannot be duplicate within same employee
3. **BenefitCost**:
   - Employee cost cannot be negative
   - Dependent cost cannot be negative
   - Must have currency (USD)
   - Valid from must be before valid to (if specified)
4. **Discount**:
   - Must have ID, code, description (non-empty strings)
   - Percentage must be between 0 and 100
   - Code must be unique

## Domain Services

### EmployeeService
- **Responsibility**: Manage employee lifecycle and operations
- **Key Methods**:
  - `createEmployee(data: EmployeeCreate): Promise<Employee>`
  - `findAll(): Promise<EmployeeInfo[]>`
  - `findById(id: string): Promise<EmployeeDetail | null>`
  - `updateEmployee(id: string, data: EmployeeUpdate): Promise<Employee>`
  - `deleteEmployee(id: string): Promise<void>`
- **Features**: Email uniqueness validation, discount calculation, dependent management

### BenefitCostService
- **Responsibility**: Manage benefit cost configurations
- **Key Methods**:
  - `getAll(): Promise<BenefitCost[]>`
  - `create(data: BenefitCostCreate): Promise<BenefitCost>`
  - `getCurrentBenefitCosts(nowParam?: Date): Promise<BenefitCost>`
- **Features**: Temporal validity, automatic cost versioning

### DiscountService
- **Responsibility**: Apply discount rules and manage discount configurations
- **Key Methods**:
  - `getAll(): Promise<DiscountViewModel[]>`
  - `calculateDiscountPercentage(context: DiscountContext): Promise<number>`
  - `updateDiscount(update: DiscountUpdate): Promise<Discount>`
- **Features**: Caching, multiple discount strategies (sum/max), configurable rules

### CostCalculator
- **Responsibility**: Calculate costs with discounts applied
- **Key Methods**:
  - `calculateEmployeeCost(input: EmployeeCostCalculatorInput): number`
  - `calculateDependentCosts(input: DependentCostCalculatorInput): DependentCostsCalculatorOutput`
  - `calculateTotalEmployeeCost(input: TotalCostCalculatorInput): TotalCostResult`
- **Features**: Discount application, paycheck distribution

### DiscountCalculator
- **Responsibility**: Apply specific discount rules
- **Key Methods**:
  - `calculateDiscountPercentage(context: DiscountContext): number`
- **Features**: Strategy pattern for discount combination, configurable rules

### DefaultValuesService
- **Responsibility**: Provide default configuration values
- **Key Methods**:
  - `getEmploymentDefaults(): Promise<EmploymentDefaults>`
- **Features**: Centralized configuration management

## Aggregates

### EmployeeAggregate
- **Root**: Employee
- **Entities**: Dependents, BenefitCostAccepted
- **Invariants**:
  - Employee must exist before adding dependents
  - Dependents must reference valid employee
  - Employee deletion cascades to dependents and benefit cost acceptances
  - Email must be unique across all employees
  - Dependents cannot be duplicated within same employee

### BenefitCostAggregate
- **Root**: BenefitCost
- **Entities**: BenefitCostAccepted
- **Invariants**:
  - BenefitCost must have valid temporal period
  - Only one active BenefitCost at a time
  - BenefitCostAccepted must reference valid BenefitCost

## Database Schema

### Tables
1. **employees**: Employee root aggregate
2. **dependents**: Dependent entities (cascade delete from employees)
3. **benefit_costs**: BenefitCost configurations with temporal validity
4. **discounts**: Discount rules and configurations
5. **benefit_costs_accepted**: Temporal relationship between employees and benefit costs

### Key Relationships
- `employees.id` → `dependents.employee_id` (1:N, cascade delete)
- `employees.id` → `benefit_costs_accepted.employee_id` (1:N, cascade delete)
- `benefit_costs.id` → `benefit_costs_accepted.benefit_cost_id` (1:N, cascade delete)

### Indexes
- Email uniqueness on employees
- Employee ID on dependents
- Active status on discounts
- Temporal validity on benefit costs

## Domain Events

### EmployeeCreated
- **Trigger**: New employee added via EmployeeService.createEmployee()
- **Data**: Employee details, calculated discount percentage
- **Handlers**: Create BenefitCostAccepted relationship, initialize benefits calculation

### DependentAdded
- **Trigger**: New dependent added to employee
- **Data**: Dependent details, employee ID, calculated discount percentage
- **Handlers**: Recalculate employee benefits, update cost calculations

### BenefitCostUpdated
- **Trigger**: New BenefitCost created via BenefitCostService.create()
- **Data**: New cost configuration, validity period
- **Handlers**: Invalidate previous BenefitCost (set validTo), update all active calculations

### DiscountUpdated
- **Trigger**: Discount configuration changed via DiscountService.updateDiscount()
- **Data**: Discount ID, new percentage/status
- **Handlers**: Invalidate discount cache, recalculate affected employee costs

## Error Handling

### Domain Errors
- **ValidationError**: Base class for validation failures
- **EmailValidationError**: Specific email format/duplication errors
- **Business Rule Violations**: Thrown by domain entities during validation

### Error Recovery
- Email uniqueness conflicts handled at service level
- Temporal validity conflicts prevented by domain logic
- Discount calculation errors handled with fallback to 0%

## Benefits of This Model

1. **Separation of Concerns**: Business logic separated from UI and infrastructure
2. **Testability**: Domain services and entities can be unit tested independently
3. **Maintainability**: Clear boundaries between entities, services, and infrastructure
4. **Extensibility**: Easy to add new discount rules, cost calculations, or entities
5. **Domain Language**: Code reflects business terminology and concepts
6. **Invariant Protection**: Business rules enforced at domain level
7. **Temporal Validity**: Support for cost changes over time
8. **Caching**: Performance optimization in DiscountService
9. **Strategy Pattern**: Flexible discount calculation strategies

## Implementation Notes

- **Domain-Driven Design**: Rich domain model with business behavior in entities
- **Temporal Patterns**: BenefitCost and BenefitCostAccepted support time-based validity
- **Strategy Pattern**: DiscountCalculator supports multiple discount combination strategies
- **Caching**: DiscountService implements TTL-based caching for performance
- **Validation**: Comprehensive validation at entity and service levels
- **Error Handling**: Structured error types with specific error codes
- **Database Design**: Proper foreign key relationships with cascade deletes
- **Performance**: Indexes on frequently queried fields
