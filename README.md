# Paylocity Healthcare Benefits Calculator

Next.js application for managing employees, dependents, and calculating healthcare benefits with Docker support.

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

## 🛠️ Development Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Production server
npm start

# Linting
npm run lint

# Database commands
npm run db:generate    # Generate Drizzle migrations
npm run db:migrate     # Run migrations
npm run db:studio      # Open Drizzle Studio
npm run db:seed        # Seed database with test data

# Useful combinations
npm run build && npm start    # Build + production server
npm run db:generate && npm run db:migrate  # Generate + migrate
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
│   ├── app/                 # Next.js App Router
│   ├── components/          # React components
│   ├── db/                  # Database schema & migrations
│   └── lib/                 # Utility functions
├── data/                    # SQLite database
├── docs/                    # Documentation
├── Dockerfile               # Production Docker image
├── docker-compose.yml       # Docker Compose setup
└── .dockerignore            # Docker ignore patterns
```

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

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Next.js Docker Examples](https://github.com/vercel/next.js/tree/canary/examples/with-docker)

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) file.
