# Architecture Documentation - Paylocity Healthcare Benefits Calculator

**Last Updated**: 2024-12-19

## Overview

This document describes the architecture of the Paylocity Healthcare Benefits Calculator application. The application is built using modern web technologies with a focus on clean architecture principles, domain-driven design, and maintainable code structure.

## Technology Stack

### Frontend
- **Framework**: Next.js 15.5.2 with App Router
- **UI Library**: Material-UI (MUI) 7.3.1
- **State Management**: TanStack Query (React Query) 5.85.6
- **Forms**: React Hook Form 7.62.0 with Zod validation
- **Styling**: MUI styling
- **Language**: TypeScript 5

### Backend
- **Runtime**: Node.js with Next.js API Routes
- **Database**: SQLite with Drizzle ORM 0.44.5
- **Database Client**: LibSQL 0.15.14
- **Validation**: Zod 4.1.5
- **HTTP Client**: Axios 1.11.0

### Development & Deployment
- **Containerization**: Docker with Docker Compose
- **Database Migrations**: Drizzle Kit 0.31.4
- **Linting**: ESLint 9
- **Package Manager**: npm

## Architecture Layers

The application follows a layered architecture pattern with clear separation of concerns:

### 1. Presentation Layer (UI)
**Location**: `src/app/`, `src/components/`

- **Next.js App Router**: File-based routing with server and client components
- **Material-UI Components**: Consistent design system
- **Client Components**: Interactive UI elements with React hooks
- **Server Components**: Static content and initial data loading
- **Error Boundaries**: Graceful error handling in UI

### 2. Application Layer (API)
**Location**: `src/app/api/`

- **REST API Routes**: Next.js API routes for CRUD operations
- **Request/Response Handling**: JSON serialization and validation
- **Error Handling**: Structured error responses with proper HTTP status codes
- **Middleware Integration**: Database initialization and request processing

### 3. Domain Layer (Business Logic)
**Location**: `src/domain/`

- **Entities**: Core business objects (Employee, Dependent, BenefitCost, Discount)
- **Services**: Business logic and operations
- **Value Objects**: Immutable data structures (Money, PayPeriod)
- **Schemas**: Data validation and transformation
- **ViewModels**: Data transfer objects for UI

### 4. Infrastructure Layer (Data & External)
**Location**: `src/db/`, `src/infrastructure/`

- **Database**: SQLite with Drizzle ORM
- **Migrations**: Version-controlled database schema changes
- **Seeding**: Initial data population
- **HTTP Client**: Axios configuration for external APIs

## Database Architecture

### Schema Design
The database uses a relational model with the following key tables:

```sql
-- Core entities
employees (id, firstName, lastName, email, payRate, paychecksPerYear, discountPercentage)
dependents (id, firstName, lastName, employeeId, discountPercentage)
benefit_costs (id, employeeCost, dependentCost, currency, validFrom, validTo)
discounts (id, code, description, percentage, active)

-- Relationship tables
benefit_costs_accepted (id, employeeId, benefitCostId, validFrom, validTo)
```

### Key Design Principles
- **Temporal Validity**: BenefitCost and BenefitCostAccepted support time-based validity
- **Cascade Deletes**: Proper referential integrity with cascade deletion
- **Unique Constraints**: Email uniqueness and discount code uniqueness
- **Indexes**: Performance optimization on frequently queried fields

## Component Architecture

### Client Components
**Location**: `src/components/clients/`

- **Feature-based Organization**: Components grouped by business functionality
- **Reusable Components**: Shared UI components with consistent interfaces
- **State Management**: Local state with React hooks and TanStack Query
- **Error Handling**: Component-level error boundaries

### Server Components
**Location**: `src/components/server/`

- **Layout Components**: Main application layout and navigation
- **Server-side Rendering**: Initial data loading and SEO optimization
- **Static Content**: Non-interactive UI elements

## State Management

### TanStack Query
- **Server State**: API data caching and synchronization
- **Optimistic Updates**: Immediate UI feedback for mutations
- **Error Handling**: Centralized error management
- **Background Refetching**: Automatic data freshness

### Local State
- **React Hooks**: Component-level state management
- **Form State**: React Hook Form for complex form handling
- **UI State**: Modal states, loading indicators, etc.

## Middleware Architecture

### Request Processing Pipeline
**Location**: `src/middleware.ts`, `src/middlewares/`

1. **Static Files Middleware**: Handle static asset requests
2. **Database Middleware**: Initialize database connections
3. **API Routes Middleware**: Process API requests

### Middleware Chain
```typescript
const middlewareChain: NextMiddleware[] = [
  staticFilesMiddleware,
  dbMiddleware,
  apiRoutesMiddleware,
];
```

## API Design

### RESTful Endpoints
- **Employees**: `/api/employees` (GET, POST)
- **Employee Details**: `/api/employees/[id]` (GET, PUT, DELETE)
- **Dependents**: `/api/employees/[id]/dependents` (GET, POST, PUT, DELETE)
- **Benefit Costs**: `/api/benefit-costs` (GET, POST)
- **Discounts**: `/api/discounts` (GET, PUT)

### Request/Response Format
- **Content-Type**: `application/json`
- **Validation**: Zod schemas for request validation
- **Error Responses**: Structured error objects with codes and messages
- **Success Responses**: Consistent data format

## Security Considerations

### Input Validation
- **Zod Schemas**: Runtime type checking and validation
- **SQL Injection Prevention**: Parameterized queries via Drizzle ORM
- **XSS Protection**: React's built-in XSS protection

### Data Protection
- **Email Uniqueness**: Database-level constraints
- **Cascade Deletes**: Proper data cleanup
- **Temporal Validity**: Data integrity over time

## Performance Optimizations

### Frontend
- **Code Splitting**: Next.js automatic code splitting
- **Image Optimization**: Next.js Image component
- **Caching**: TanStack Query caching strategies
- **Bundle Optimization**: Tree shaking and dead code elimination

### Backend
- **Database Indexes**: Optimized query performance
- **Connection Pooling**: Efficient database connections
- **Caching**: Discount calculation caching
- **Lazy Loading**: On-demand data loading

## Development Workflow

### Database Management
```bash
# Generate migrations
npm run db:generate

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Open database studio
npm run db:studio
```

### Development Commands
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Deployment Architecture

### Docker Configuration
- **Multi-stage Build**: Optimized production image
- **Health Checks**: Application health monitoring
- **Volume Mounts**: Database persistence
- **Network Configuration**: Isolated container network

### Environment Configuration
- **Development**: Local SQLite database
- **Production**: Containerized deployment with Docker Compose
- **Environment Variables**: Configuration management

## Testing Strategy

### Unit Testing
- **Domain Services**: Business logic testing
- **Components**: React component testing
- **Utilities**: Helper function testing

### Integration Testing
- **API Endpoints**: End-to-end API testing
- **Database Operations**: Data persistence testing
- **User Flows**: Complete user journey testing

## Monitoring and Observability

### Error Tracking
- **Error Boundaries**: React error boundaries
- **API Error Handling**: Structured error responses
- **Logging**: Console logging for debugging

### Performance Monitoring
- **Query Performance**: TanStack Query DevTools
- **Bundle Analysis**: Next.js bundle analyzer
- **Database Performance**: Query execution monitoring

## Future Considerations

### Scalability
- **Database Migration**: PostgreSQL for production scale
- **Caching Layer**: Redis for distributed caching
- **Load Balancing**: Multiple application instances

### Feature Extensions
- **Authentication**: User authentication and authorization
- **Audit Logging**: Change tracking and compliance
- **Reporting**: Advanced analytics and reporting
- **API Versioning**: Backward compatibility management

## Architecture Diagrams

### System Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        UI[React Components]
        Forms[React Hook Form]
        State[TanStack Query]
    end
    
    subgraph "Next.js Application"
        App[App Router]
        API[API Routes]
        MW[Middleware]
    end
    
    subgraph "Domain Layer"
        Entities[Domain Entities]
        Services[Domain Services]
        Schemas[Validation Schemas]
    end
    
    subgraph "Infrastructure Layer"
        DB[(SQLite Database)]
        ORM[Drizzle ORM]
        HTTP[Axios Client]
    end
    
    UI --> App
    Forms --> App
    State --> API
    App --> API
    API --> MW
    MW --> Services
    Services --> Entities
    Services --> Schemas
    Services --> ORM
    ORM --> DB
    Services --> HTTP
```

### Database Schema Relationships

```mermaid
erDiagram
    EMPLOYEES {
        string id PK
        string firstName
        string lastName
        string email UK
        number payRate
        number paychecksPerYear
        number discountPercentage
        datetime createdDate
    }
    
    DEPENDENTS {
        string id PK
        string firstName
        string lastName
        string employeeId FK
        number discountPercentage
        datetime createdDate
    }
    
    BENEFIT_COSTS {
        string id PK
        number employeeCost
        number dependentCost
        string currency
        datetime validFrom
        datetime validTo
        datetime createdDate
    }
    
    DISCOUNTS {
        string id PK
        string code UK
        string description
        number percentage
        boolean active
        datetime createdDate
    }
    
    BENEFIT_COSTS_ACCEPTED {
        string id PK
        string employeeId FK
        string benefitCostId FK
        datetime validFrom
        datetime validTo
        datetime acceptedAt
        datetime createdDate
    }
    
    EMPLOYEES ||--o{ DEPENDENTS : "has"
    EMPLOYEES ||--o{ BENEFIT_COSTS_ACCEPTED : "accepts"
    BENEFIT_COSTS ||--o{ BENEFIT_COSTS_ACCEPTED : "accepted_by"
```

### Component Architecture

```mermaid
graph TD
    subgraph "App Router Structure"
        Root[Root Layout]
        Main[Main Layout]
        Pages[Pages]
    end
    
    subgraph "Client Components"
        EmployeeCard[Employee Card]
        EmployeeDetail[Employee Detail]
        BenefitCosts[Benefit Costs]
        Discounts[Discounts]
        SetupWizard[Setup Wizard]
    end
    
    subgraph "Server Components"
        MainLayout[Main Layout]
        AppMenu[App Menu]
        ServerInit[Server Initializer]
    end
    
    subgraph "Providers"
        QueryProvider[Query Provider]
        SnackbarProvider[Snackbar Provider]
        ErrorBoundary[Error Boundary]
    end
    
    Root --> Main
    Main --> Pages
    Main --> MainLayout
    Main --> QueryProvider
    QueryProvider --> SnackbarProvider
    SnackbarProvider --> ErrorBoundary
    ErrorBoundary --> EmployeeCard
    ErrorBoundary --> EmployeeDetail
    ErrorBoundary --> BenefitCosts
    ErrorBoundary --> Discounts
    ErrorBoundary --> SetupWizard
```

### API Request Flow

```mermaid
sequenceDiagram
    participant UI as React Component
    participant Query as TanStack Query
    participant API as Next.js API Route
    participant MW as Middleware
    participant Service as Domain Service
    participant DB as Database
    
    UI->>Query: useQuery/useMutation
    Query->>API: HTTP Request
    API->>MW: Process Request
    MW->>Service: Business Logic
    Service->>DB: Database Operation
    DB-->>Service: Result
    Service-->>MW: Domain Object
    MW-->>API: Response Data
    API-->>Query: JSON Response
    Query-->>UI: Cached Data
```

### Middleware Pipeline

```mermaid
graph LR
    Request[HTTP Request] --> Static[Static Files Middleware]
    Static --> DB[Database Middleware]
    DB --> API[API Routes Middleware]
    API --> Response[HTTP Response]
    
    subgraph "Middleware Chain"
        Static
        DB
        API
    end
```

## Conclusion

The Paylocity Healthcare Benefits Calculator follows modern web development best practices with a focus on maintainability, scalability, and user experience. The layered architecture ensures clear separation of concerns while the domain-driven design approach keeps business logic centralized and testable.

The application is designed to be easily extensible for future requirements while maintaining high code quality and performance standards.
