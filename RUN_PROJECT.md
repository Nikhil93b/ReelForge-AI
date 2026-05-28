# How to Run ReelForge AI

This guide provides step-by-step instructions to set up and run the ReelForge AI project on your local machine.

## Prerequisites

- **Node.js** 20+ or higher
- **Python** 3.11+ or higher
- **PostgreSQL** 15+ (or Docker for containerized PostgreSQL)
- **Redis** 7+ (or Docker for containerized Redis)
- **pnpm** or npm (recommended: pnpm)
- **Docker** (optional, for containerized services)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/ReelEditor.git
cd ReelEditor
```

### 2. Install Dependencies

```bash
# Install root dependencies
pnpm install

# Install web app dependencies
cd apps/web
pnpm install
cd ../..

# Install AI worker dependencies
cd services/ai-worker
pip install pydantic==2.10.0 pydantic-settings==2.7.0 bullmq==2.25.2 redis==6.4.0 loguru==0.7.2 httpx==0.25.2 fastapi uvicorn
cd ../..
```

## Database Setup

### Option A: Using Docker (Recommended for Development)

```bash
# Start PostgreSQL in Docker
docker run --name reelforge-postgres \
  -e POSTGRES_USER=reelforge \
  -e POSTGRES_PASSWORD=reelforge123 \
  -e POSTGRES_DB=reelforge \
  -p 5432:5432 \
  -d postgres:15

# Start Redis in Docker (if not already running)
docker run --name reelforge-redis -p 6379:6379 -d redis:7
```

### Option B: Using Local Installation

```bash
# Install PostgreSQL 15+ on your system
# Create database
createdb reelforge

# Install Redis 7+ on your system
# Start Redis server
redis-server
```

### Run Database Migrations

```bash
cd packages/db

# Create .env file in packages/db
echo DATABASE_URL=postgresql://reelforge:reelforge123@localhost:5432/reelforge > .env

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init
```

## Environment Variables

### Create .env file in `apps/web/`

```bash
cd apps/web
cat > .env << EOF
DATABASE_URL=postgresql://reelforge:reelforge123@localhost:5432/reelforge
NEXTAUTH_SECRET=development-secret-key-change-in-production
QUEUE_REDIS_URL=redis://localhost:6379
S3_REGION=us-east-1
S3_BUCKET_NAME=reelforge-uploads
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
AI_WORKER_URL=http://localhost:8000
EOF
cd ../..
```

### Create .env file in `services/ai-worker/`

```bash
cd services/ai-worker
cat > .env << EOF
DATABASE_URL=postgresql://reelforge:reelforge123@localhost:5432/reelforge
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
S3_BUCKET_NAME=reelforge-uploads
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
NEXTAUTH_SECRET=development-secret-key-change-in-production
NEXTAUTH_URL=http://localhost:3000
API_URL=http://localhost:3000
WORKER_CONCURRENCY=1
LOG_LEVEL=INFO
RENDER_WORKER_URL=http://localhost:8000
EOF
cd ../..
```

## Running the Project

### Terminal 1: Start Frontend Development Server

```bash
cd apps/web
pnpm dev
```

The frontend will be available at: **http://localhost:3000**

### Terminal 2: Start AI Worker

```bash
cd services/ai-worker
python main.py
```

The AI worker API will be available at: **http://localhost:8000**

## Verification

### 1. Check Frontend Health

Open http://localhost:3000 in your browser.

### 2. Check AI Worker Health

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "ai-worker",
  "version": "1.0.0"
}
```

### 3. Test API Endpoints

```bash
# Get a test token with project
curl -X POST http://localhost:3000/api/test/auth \
  -H "Content-Type: application/json" \
  -d '{"action":"create_project","name":"Test Project with Files"}'

# This will return a token and project ID that you can use to test synthesis
```

## Common Commands

### Development

```bash
# Frontend development server
cd apps/web
pnpm dev

# Frontend build
pnpm build

# Frontend linting
pnpm lint

# Frontend type checking
pnpm tsc --noEmit

# Frontend formatting
pnpm format
```

### Database

```bash
cd packages/db

# Generate Prisma Client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# Reset database (development only)
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio
```

### AI Worker

```bash
cd services/ai-worker

# Run AI worker
python main.py

# Install additional dependencies (for full ML features)
pip install torch==2.6.0 torchvision torchaudio transformers librosa opencv-python mediapipe faster-whisper pyscenedetect moviepy ffmpeg-python boto3
```

### Docker Commands

```bash
# Start PostgreSQL
docker start reelforge-postgres

# Stop PostgreSQL
docker stop reelforge-postgres

# Remove PostgreSQL container
docker rm reelforge-postgres

# View PostgreSQL logs
docker logs reelforge-postgres

# Start Redis
docker start reelforge-redis

# Stop Redis
docker stop reelforge-redis
```

## Troubleshooting

### Port Already in Use

If port 3000 or 8000 is already in use:

```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check PostgreSQL logs
docker logs reelforge-postgres

# Restart PostgreSQL
docker restart reelforge-postgres
```

### Prisma Client Issues

```bash
# Stop the development server
# Regenerate Prisma Client
cd packages/db
npx prisma generate

# Restart development server
```

### AI Worker Dependencies Issues

If you encounter Python dependency issues:

```bash
# Use the simplified dependencies (no ML features required for API to work)
cd services/ai-worker
pip install pydantic==2.10.0 pydantic-settings==2.7.0 bullmq==2.25.2 redis==6.4.0 loguru==0.7.2 httpx==0.25.2 fastapi uvicorn
```

## Project Structure

```
ReelEditor/
├── apps/
│   └── web/                      # Next.js frontend
│       ├── src/
│       │   ├── app/              # Next.js app directory
│       │   ├── components/       # React components
│       │   ├── lib/              # Utility libraries
│       │   └── test/             # Unit tests
│       ├── tests/                # E2E tests
│       └── package.json
├── packages/
│   ├── db/                       # Prisma database
│   ├── storage/                  # Storage utilities
│   └── ui/                       # Shared UI components
├── services/
│   └── ai-worker/                # Python AI workers
│       ├── src/
│       │   ├── workers/          # AI worker implementations
│       │   ├── orchestration/    # Pipeline orchestrator
│       │   ├── queue/            # Queue management
│       │   └── config.py         # Configuration
│       └── requirements.txt
├── docs/                         # Documentation
└── .github/workflows/            # CI/CD pipelines
```

## Next Steps

After successfully running the project:

1. Open http://localhost:3000 in your browser
2. Create an account or use the test endpoint
3. Upload audio and video files
4. Start synthesis
5. Monitor progress in the dashboard
6. Download the generated reel

## Support

For more information, refer to:
- [API Documentation](./docs/API.md)
- [User Guide](./docs/USER_GUIDE.md)
- [Developer Guide](./docs/DEVELOPER_GUIDE.md)
- [Troubleshooting Guide](./docs/TROUBLESHOOTING.md)
