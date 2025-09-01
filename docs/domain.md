# Domain Model - Healthcare Benefits Application

## Core Entities

### Employee
- **Identity**: Unique ID, immutable
- **Personal Info**: First name, last name, email
- **Employment**: Pay rate ($2000 per paycheck, 26 paychecks/year)
- **Relationships**: Collection of dependents
- **Timestamps**: Created/updated dates

### Dependent
- **Identity**: Unique ID, immutable
- **Personal Info**: First name, last name
- **Relationship**: Type (spouse, child, other)
- **Employee**: Reference to parent employee
- **Timestamps**: Created/updated dates

## Value Objects

### Money
- **Amount**: Decimal value
- **Currency**: USD (fixed for this application)
- **Operations**: Addition, subtraction, multiplication, division

### Discount
- **Type**: Percentage-based (10% for names starting with "A")
- **Calculation**: Applied to individual costs before aggregation

### PayPeriod
- **Frequency**: Bi-weekly (26 per year)
- **Amount**: $2000 per paycheck

## Business Rules

### Benefits Cost Calculation
1. **Employee Cost**: $1000/year base
2. **Dependent Cost**: $500/year per dependent
3. **Discount Rule**: 10% off for names starting with "A"
4. **Calculation Order**:
   - Calculate base costs
   - Apply individual discounts
   - Sum total costs
   - Distribute across pay periods

### Validation Rules
1. **Employee**: Must have first name, last name, valid email
2. **Dependent**: Must have first name, last name, valid relationship
3. **Names**: Cannot be empty, must be strings
4. **Email**: Must be valid email format

## Domain Services

### BenefitsCalculator
- **Responsibility**: Calculate total benefits costs
- **Input**: Employee with dependents
- **Output**: BenefitsCost breakdown
- **Methods**:
  - `calculateEmployeeCost(employee: Employee): Money`
  - `calculateDependentCosts(dependents: Dependent[]): Money`
  - `applyDiscounts(costs: Money[], names: string[]): Money[]`
  - `distributeAcrossPayPeriods(totalCost: Money): Money`

### DiscountService
- **Responsibility**: Apply discount rules
- **Input**: Name and base cost
- **Output**: Discounted cost
- **Rules**: 10% off for names starting with "A"

## Aggregates

### EmployeeAggregate
- **Root**: Employee
- **Entities**: Dependents
- **Invariants**:
  - Employee must exist before adding dependents
  - Dependents must reference valid employee
  - Employee deletion cascades to dependents

## Repository Interfaces

### EmployeeRepository
```typescript
interface EmployeeRepository {
  findById(id: string): Promise<Employee | null>;
  findAll(): Promise<Employee[]>;
  save(employee: Employee): Promise<void>;
  delete(id: string): Promise<void>;
}
```

### DependentRepository
```typescript
interface DependentRepository {
  findByEmployeeId(employeeId: string): Promise<Dependent[]>;
  save(dependent: Dependent): Promise<void>;
  delete(id: string): Promise<void>;
}
```

## Domain Events

### EmployeeCreated
- **Trigger**: New employee added
- **Data**: Employee details
- **Handlers**: Initialize benefits calculation

### DependentAdded
- **Trigger**: New dependent added to employee
- **Data**: Dependent details, employee ID
- **Handlers**: Recalculate employee benefits

### BenefitsUpdated
- **Trigger**: Any change affecting benefits costs
- **Data**: Employee ID, new cost breakdown
- **Handlers**: Update UI, persist changes

## Benefits of This Model

1. **Separation of Concerns**: Business logic separated from UI
2. **Testability**: Domain services can be unit tested independently
3. **Maintainability**: Clear boundaries between entities and services
4. **Extensibility**: Easy to add new discount rules or cost calculations
5. **Domain Language**: Code reflects business terminology
6. **Invariant Protection**: Business rules enforced at domain level

## Implementation Notes

- Use **Domain-Driven Design** principles
- Implement **Rich Domain Model** (not anemic)
- Keep entities focused on business behavior
- Use **Factory Pattern** for complex object creation
- Implement **Specification Pattern** for complex queries
- Use **Unit of Work** pattern for transaction management
