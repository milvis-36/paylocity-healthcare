# Paylocity Healthcare Benefits Calculator

> TLDR: Use `docker-compose up --build` to start the application, or `npm run dev` for development if you have Node.js 22 installed.
>
> The application will take care of the database, you don't need to worry about it. There is a UI wizard for setting up the application.
>
> The application was created with AI assistance, but architecture and UX was designed by me.

![Paylocity](./Paylocity.gif)

# Interesting points

- The application follows Clean Architecture and a simplified form of Domain-Driven Design (e.g., without the repository pattern) while preserving the core ideas.
- It is a full-stack application built with Material UI, Next.js, and Drizzle ORM.
- It is designed to leverage SSR.
- It is containerized with Docker.
- It uses React Query for state management and leverages React Server Components and Server Actions for server-side rendering.
- It uses React Hook Form for form handling.
- It uses Zod for validation.
- It is styled with the Paylocity theme.
- It adheres to accessibility best practices.
- It has a responsive design.

## Trade-offs & Design Decisions

### Performance vs. Consistency
- **Discounts calculated at entity-creation time**: Improves performance by avoiding real-time calculations, but means discount changes don't affect existing employees until they're updated.
- **Benefit cost captured at employee creation**: Similar performance benefit, but requires manual updates when benefit costs change.
- **Shared calculation code**: Ensures consistency between client and server while enabling optimistic updates for better UX.

### Architecture Simplifications
- **Simplified DDD**: Services use Drizzle ORM directly instead of repository pattern to reduce complexity and boilerplate code.
- **No transactions**: Simplified for this use case, but could be problematic in high-concurrency scenarios.
- **SQLite over PostgreSQL**: Chosen for simplicity and single-user deployment, but limits scalability.

### Technology Choices
- **Next.js App Router**: Chosen for SSR capabilities and modern React patterns, but adds complexity compared to traditional SPA.
- **Material-UI**: Provides consistent design system and accessibility, but adds bundle size.
- **TanStack Query**: Excellent for server state management, but adds learning curve.
- **Drizzle ORM**: Type-safe and lightweight, but less mature than Prisma.

### UX Decisions
- **Server-side rendering**: Improves initial load time and SEO, but adds server complexity.
- **Setup wizard**: Guides users through initial configuration, but adds complexity to the codebase.
- TODO: improve focus behavior of inputs

## Implementation Comments

### Code Organization
- **Domain-driven structure**: Business logic is separated from infrastructure concerns, making the codebase more maintainable and testable.
- **Shared validation schemas**: Zod schemas are shared between client and server to ensure data consistency.
- **Custom hooks pattern**: TanStack Query hooks are organized by feature, providing a clean API for components.

### Error Handling Strategy
- **Graceful degradation**: Components use error boundaries to prevent crashes and provide fallback UI.
- **User-friendly messages**: Error messages are designed to be actionable for end users.
- **Development debugging**: Detailed error information is available in development mode.
- **Global error handling**: Errorsa are handled globally in the QueryProvider.

### State Management Approach
- **Server state separation**: TanStack Query handles server state, React hooks handle local UI state.
- **Optimistic updates**: Mutations provide immediate feedback while maintaining data consistency.
- **Cache invalidation**: Strategic cache updates ensure UI stays in sync with server state.

### Testing Philosophy
- **Business logic focus**: Unit tests primarily cover domain services and calculation logic.

## Extension points
- Discounts can be added or removed; they are not hard-coded. Their values are stored in the database, and the logic to apply them lives in the code.
- The current benefit cost is stored in the database and can be updated.
- The calculation logic could consider start and end dates for the benefit cost.

---

**Last Updated**: 2025-09-03

Next.js application for managing employees, dependents, and calculating healthcare benefits with Docker support. Built with clean architecture principles, domain-driven design, and comprehensive testing.

## 🎯 Features

- **Employee Management**: CRUD operations for employees and dependents
- **Benefits Calculator**: Real-time cost calculations with discount support
- **Discount System**: Automatic 10% discount for names starting with "A"
- **Responsive Design**: Material-UI based modern interface
- **Data Persistence**: SQLite database with Drizzle ORM
- **Testing**: Comprehensive unit and integration tests
- **Docker Support**: Production-ready containerization

## 🚀 Quick Start

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

### Production (Docker)

```bash
# Build and run with Docker Compose
docker-compose up --build

# Or standalone
docker build -t paylocity-app .
docker run -p 3000:3000 paylocity-app
```

## 🐳 Docker Deployment

### Docker Compose (Recommended)

```bash
# Start in background
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Standalone Docker

```bash
# Build image
docker build -t paylocity-app .

# Run container
docker run -d \
  --name paylocity-container \
  -p 3000:3000 \
  -e NODE_ENV=production \
  paylocity-app

# View logs
docker logs -f paylocity-container

# Stop and remove
docker stop paylocity-container
docker rm paylocity-container
```

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 15.5.2 with App Router
- **UI Library**: Material-UI (MUI) 7.3.1
- **State Management**: TanStack Query (React Query) 5.85.6
- **Forms**: React Hook Form 7.62.0 with Zod validation
- **Styling**: MUI styling system
- **Language**: TypeScript 5

### Backend
- **Runtime**: Node.js with Next.js API Routes
- **Database**: SQLite with Drizzle ORM 0.44.5
- **Database Client**: LibSQL 0.15.14
- **Validation**: Zod 4.1.5
- **HTTP Client**: Axios 1.11.0

### Development & Testing
- **Testing**: Jest 30.1.3 with Testing Library
- **Linting**: ESLint 9
- **Database Migrations**: Drizzle Kit 0.31.4
- **Containerization**: Docker with Docker Compose

## 🧪 Testing

### Test Commands
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure
- **Unit Tests**: Domain services and business logic
- **Component Tests**: React components with Testing Library
- **Integration Tests**: API endpoints and database operations
- **Test Coverage**: Comprehensive coverage reporting

## 🛠️ Development Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Production server
npm start

# Linting
npm run lint

# Testing
npm test                 # Run all tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage

# Database commands
npm run db:generate    # Generate Drizzle migrations
npm run db:migrate     # Run migrations
npm run db:studio      # Open Drizzle Studio
npm run db:seed        # Seed database with test data

# Useful combinations
npm run build && npm start    # Build + production server
npm run db:generate && npm run db:migrate  # Generate + migrate
```

## 💼 Business Logic

### Healthcare Benefits Calculation
- **Employee Cost**: $1000/year per employee
- **Dependent Cost**: $500/year per dependent
- **Pay Period**: 26 paychecks per year
- **Base Pay**: $2000 per paycheck

### Discount System
- **Name-based Discount**: 10% discount for names starting with "A"
- **Applied To**: Both employees and dependents
- **Calculation**: Applied to benefit costs before paycheck calculation

### Cost Calculation Example
```
Employee: John Doe (no discount)
- Annual benefit cost: $1000
- Per paycheck: $1000 ÷ 26 = $38.46

Employee: Alice Smith (10% discount)
- Annual benefit cost: $1000 × 0.9 = $900
- Per paycheck: $900 ÷ 26 = $34.62

Dependent: Anna Johnson (10% discount)
- Annual benefit cost: $500 × 0.9 = $450
- Per paycheck: $450 ÷ 26 = $17.31
```

## 🔧 Environment Variables

Create `.env.local` file:

```env
# Database
DATABASE_URL="file:./data/database.sqlite"

# Next.js
NODE_ENV="development"
PORT=3000
```

## 📁 Project Structure

```
paylocity-healthcare/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (main)/            # Main application routes
│   │   ├── api/               # API routes
│   │   └── setup/             # Setup wizard
│   ├── components/            # React components
│   │   ├── clients/           # Client-side components
│   │   └── server/            # Server-side components
│   ├── domain/                # Domain layer (DDD)
│   │   ├── entities/          # Domain entities
│   │   ├── services/          # Business logic services
│   │   ├── schemas/           # Validation schemas
│   │   └── viewmodels/        # Data transfer objects
│   ├── db/                    # Database layer
│   │   ├── schema.ts          # Database schema
│   │   ├── migrate.ts         # Migration runner
│   │   └── seed.ts            # Database seeding
│   ├── hooks/                 # Custom React hooks
│   │   ├── queries/           # TanStack Query hooks
│   │   └── mutations/         # Mutation hooks
│   ├── infrastructure/        # Infrastructure layer
│   ├── middlewares/           # Custom middleware
│   ├── providers/             # React context providers
│   ├── types/                 # TypeScript type definitions
│   └── utils/                 # Utility functions
├── data/                      # SQLite database files
├── docs/                      # Documentation
│   ├── architecture.md        # Architecture documentation
│   ├── domain.md              # Domain documentation
│   └── prd.md                 # Product requirements
├── Dockerfile                 # Production Docker image
├── docker-compose.yml         # Docker Compose setup
├── jest.config.ts             # Jest testing configuration
├── drizzle.config.ts          # Drizzle ORM configuration
└── tsconfig.json              # TypeScript configuration
```

## 🏗️ Architecture Overview

### Clean Architecture Principles
The application follows clean architecture with clear separation of concerns:

- **Domain Layer**: Core business logic and entities
- **Application Layer**: Use cases and application services
- **Infrastructure Layer**: Database, external APIs, and frameworks
- **Presentation Layer**: UI components and user interactions

### Domain-Driven Design (DDD)
- **Entities**: Employee, Dependent, BenefitCost, Discount
- **Services**: Business logic for cost calculations and validations
- **Value Objects**: Money, PayPeriod, DiscountPercentage
- **Aggregates**: Employee with Dependents

### Key Architectural Patterns
- **Repository Pattern**: Data access abstraction
- **Service Layer**: Business logic encapsulation
- **CQRS**: Command Query Responsibility Segregation
- **Dependency Injection**: Loose coupling between layers

## 🐳 Docker Architecture

### Multistage Build
- **Build Stage**: Node.js 22 Alpine + all dependencies
- **Runtime Stage**: Minimal image with built application
- **Savings**: 70-80% smaller final image

### Security Features
- Non-root user (`nextjs`)
- Proper file permissions
- Health checks
- Alpine Linux (minimal attack surface)

### Performance
- Standalone output (`output: 'standalone'`)
- Optimized layer caching
- Minimal runtime dependencies

## 🚀 Production Deployment

### 1. Build Production Image
```bash
docker build -t paylocity-app:latest .
```

### 2. Run with Environment Variables
```bash
docker run -d \
  --name paylocity-prod \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e DATABASE_URL="file:./data/database.sqlite" \
  -v $(pwd)/data:/app/data \
  paylocity-app:latest
```

### 3. Docker Compose Production
```bash
# Run in production mode
NODE_ENV=production docker-compose up -d
```

## 🔍 Monitoring & Debugging

### Health Check
```bash
# Check application health
curl http://localhost:3000/api/health

# Docker health status
docker inspect paylocity-container | grep Health -A 10
```

### Logs
```bash
# Docker Compose logs
docker-compose logs -f app

# Docker container logs
docker logs -f paylocity-container

# Real-time logs
docker logs -f --tail=100 paylocity-container
```

### Container Inspection
```bash
# View container info
docker inspect paylocity-container

# View container stats
docker stats paylocity-container

# Execute commands in container
docker exec -it paylocity-container sh
```

## 🧹 Maintenance

### Cleanup Commands
```bash
# Stop all containers
docker stop $(docker ps -aq)

# Remove all containers
docker rm $(docker ps -aq)

# Clean unused images
docker image prune -af

# Complete cleanup
docker system prune -af --volumes
```

### Database Backup
```bash
# Backup SQLite database
docker exec paylocity-container cp /app/data/database.sqlite /app/data/backup-$(date +%Y%m%d).sqlite

# Restore from backup
docker exec paylocity-container cp /app/data/backup-20241219.sqlite /app/data/database.sqlite
```

## 🚨 Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Find process on port 3000
lsof -i :3000

# Stop process
kill -9 <PID>
```

**Permission denied:**
```bash
# Fix permissions for data folder
chmod 755 data/
chown -R $USER:$USER data/
```

**Container won't start:**
```bash
# View container logs
docker logs paylocity-container

# View container status
docker ps -a
```

**Build fails:**
```bash
# Clear Docker cache
docker builder prune -af

# Rebuild without cache
docker build --no-cache -t paylocity-app .
```

## 📡 API Documentation

### REST Endpoints

#### Employees
- `GET /api/employees` - List all employees
- `POST /api/employees` - Create new employee
- `GET /api/employees/[id]` - Get employee details
- `PUT /api/employees/[id]` - Update employee
- `DELETE /api/employees/[id]` - Delete employee

#### Dependents
- `GET /api/employees/[id]/dependents` - Get employee dependents
- `POST /api/employees/[id]/dependents` - Add dependent
- `PUT /api/employees/[id]/dependents` - Update dependents

#### Benefit Costs
- `GET /api/benefit-costs` - Get benefit cost configurations
- `POST /api/benefit-costs` - Create benefit cost
- `GET /api/benefit-costs/summaries` - Get cost summaries

#### Discounts
- `GET /api/discounts` - Get available discounts
- `PUT /api/discounts/[id]` - Update discount

### Response Format
```json
{
  "success": true,
  "data": { ... },
  "error": null
}
```

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Material-UI Documentation](https://mui.com/)
- [TanStack Query Documentation](https://tanstack.com/query)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Clean Architecture Principles](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## 🧪 Testing Strategy

### Test Types
- **Unit Tests**: Domain services, business logic, utilities
- **Component Tests**: React components with user interactions
- **Integration Tests**: API endpoints and database operations
- **E2E Tests**: Complete user workflows

### Test Coverage
- **Target Coverage**: >80% code coverage
- **Critical Paths**: 100% coverage for business logic
- **UI Components**: Focus on user interactions and edge cases

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode during development
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run specific test file
npm test -- CostCalculator.test.ts
```

## 🤝 Contributing

### Development Workflow
1. Fork repository
2. Create feature branch: `git checkout -b feature/your-feature-name`
3. Write tests for new functionality
4. Implement feature following clean architecture principles
5. Run tests: `npm test`
6. Run linting: `npm run lint`
7. Commit changes: `git commit -m "feat: add your feature"`
8. Push to branch: `git push origin feature/your-feature-name`
9. Create Pull Request

### Code Standards
- Follow TypeScript best practices
- Write comprehensive tests
- Use meaningful commit messages
- Follow clean architecture principles
- Document complex business logic

## 📄 License

MIT License - see [LICENSE](LICENSE) file.
