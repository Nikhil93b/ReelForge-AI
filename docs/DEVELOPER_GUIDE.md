# ReelForge AI - Developer Guide

## Overview

ReelForge AI is a monorepo built with Next.js (frontend), Python (AI workers), and Prisma (database). This guide covers setup, architecture, and development workflows.

## Technology Stack

### Frontend
- **Framework**: Next.js 14
- **Language**: TypeScript
- **UI Components**: Radix UI + Tailwind CSS
- **State Management**: React hooks
- **API**: Next.js API Routes

### Backend
- **AI Workers**: Python 3.11
- **Queue System**: BullMQ with Redis
- **Database**: PostgreSQL with Prisma ORM
- **Storage**: S3/Cloudflare R2

### Infrastructure
- **CI/CD**: GitHub Actions
- **Containerization**: Docker
- **Monitoring**: Custom logging + error tracking
- **Rate Limiting**: In-memory sliding window

## Project Structure

```
ReelEditor/
├── apps/
│   └── web/                      # Next.js frontend application
│       ├── src/
│       │   ├── app/              # Next.js app directory (API routes, pages)
│       │   ├── components/       # React components
│       │   ├── lib/              # Utility libraries
│       │   └── test/             # Unit tests
│       ├── tests/                # E2E tests
│       └── package.json
├── packages/
│   ├── db/                       # Prisma database schema
│   │   └── prisma/
│   │       └── schema.prisma
│   ├── storage/                  # S3/R2 storage client
│   └── ui/                       # Shared UI components
└── services/
    └── ai-worker/                # Python AI workers
        ├── src/
        │   ├── workers/          # AI worker implementations
        │   ├── orchestration/    # Pipeline orchestrator
        │   ├── queue/            # Queue management
        │   └── config.py         # Configuration
        └── requirements.txt
```

## Development Setup

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 15+
- Redis 7+
- pnpm (recommended) or npm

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

# Install AI worker dependencies
cd ../../services/ai-worker
pip install -r requirements.txt
```

### 3. Set Up Environment Variables

Create `.env` files in the following locations:

**apps/web/.env:**
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/reelforge"

# Authentication
NEXTAUTH_SECRET="your-secret-key-here"

# Redis
QUEUE_REDIS_URL="redis://localhost:6379"

# Storage (S3/R2)
S3_REGION="us-east-1"
S3_BUCKET_NAME="reelforge-uploads"
S3_ENDPOINT="https://your-r2-endpoint.r2.cloudflarestorage.com"
S3_ACCESS_KEY_ID="your-access-key"
S3_SECRET_ACCESS_KEY="your-secret-key"

# AI Worker
AI_WORKER_URL="http://localhost:8000"
RENDER_WORKER_URL="http://localhost:8000"

# Email (Resend)
RESEND_API_KEY="your-resend-api-key"

# Feature Flags
FEATURE_EMAIL_NOTIFICATIONS="true"
FEATURE_SOCIAL_SHARING="true"
FEATURE_CREDIT_SYSTEM="true"
```

**services/ai-worker/.env:**
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/reelforge"

# Redis
REDIS_URL="redis://localhost:6379"

# Storage
STORAGE_REGION="us-east-1"
STORAGE_BUCKET_NAME="reelforge-uploads"
STORAGE_ENDPOINT="https://your-r2-endpoint.r2.cloudflarestorage.com"
STORAGE_ACCESS_KEY_ID="your-access-key"
STORAGE_SECRET_ACCESS_KEY="your-secret-key"

# API
API_URL="http://localhost:3000"
RENDER_WORKER_URL="http://localhost:8000"

# Transcription
WHISPER_MODEL="base"
```

### 4. Set Up Database

```bash
# Generate Prisma client
cd packages/db
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev

# Seed database (optional)
pnpm prisma db seed
```

### 5. Start Development Servers

```bash
# Terminal 1: Start Next.js frontend
cd apps/web
pnpm dev

# Terminal 2: Start AI worker
cd services/ai-worker
python -m src.main
```

The application will be available at `http://localhost:3000`.

## Architecture

### Frontend Architecture

**Next.js App Router:**
- File-based routing in `src/app/`
- API routes in `src/app/api/`
- Server components for data fetching
- Client components for interactivity

**Component Structure:**
```
components/
├── ui/              # Reusable UI components (buttons, inputs, etc.)
├── dashboard/       # Dashboard-specific components
└── project/         # Project-related components
```

**State Management:**
- React hooks for local state
- Server components for data fetching
- API routes for backend communication

### Backend Architecture

**AI Workers:**
```
workers/
├── beat_detection/    # Audio beat analysis
├── video_analysis/    # Video content analysis
├── shot_selection/    # Intelligent shot selection
└── transition_sync/   # Transition synchronization
```

**Queue System:**
- BullMQ for job queue management
- Redis for queue storage
- Separate queues for each processing step
- Automatic retry with exponential backoff

**Orchestration:**
- Pipeline orchestrator manages the synthesis flow
- Sequential execution of processing steps
- Error handling and recovery
- Progress tracking

### Database Schema

**Core Models:**
- `User`: User accounts and authentication
- `Project`: Video projects
- `Upload`: File uploads
- `RenderJob`: Synthesis jobs
- `CreditLedger`: Credit transactions
- `AudioAnalysis`: Audio analysis results
- `VideoAnalysis`: Video analysis results
- `ShotSelection`: Shot selection results
- `TransitionTimeline`: Transition timeline data

## API Routes

### Authentication
- `POST /api/auth/signin` - User sign in
- `POST /api/auth/signup` - User registration

### Projects
- `GET /api/projects` - List user projects
- `POST /api/projects` - Create project
- `GET /api/projects/[id]` - Get project details
- `PATCH /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project

### Synthesis
- `POST /api/projects/[id]/synthesize` - Start synthesis
- `GET /api/projects/[id]/status` - Get synthesis status

### Files
- `POST /api/upload` - Upload file

### AI Analysis
- `POST /api/audio-analysis/save` - Save audio analysis
- `POST /api/video-analysis/save` - Save video analysis
- `POST /api/shot-selection/save` - Save shot selection
- `POST /api/transition-timeline/save` - Save transition timeline

## Development Workflow

### Adding a New API Endpoint

1. Create route file in `apps/web/src/app/api/your-endpoint/route.ts`
2. Implement handler with proper error handling
3. Add authentication middleware if needed
4. Add rate limiting if needed
5. Add logging middleware
6. Write unit tests in `apps/web/src/test/api/`

Example:
```typescript
import { NextRequest, NextResponse } from "next/server";
import { withLogging } from "@/lib/middleware";
import { withRateLimit, rateLimiters, keyGenerators } from "@/lib/rateLimiter";
import { handleApiError } from "@/lib/errorTracking";

export const POST = withLogging(async (request: NextRequest) => {
  try {
    await withRateLimit(rateLimiters.api, keyGenerators.byUser)(request);
    
    // Your logic here
    
    return NextResponse.json({ data: result }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      return handleApiError(error);
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
});
```

### Adding a New AI Worker

1. Create worker in `services/ai-worker/src/workers/your-worker/`
2. Implement worker class with `process` method
3. Add to queue manager
4. Update orchestrator if needed
5. Write tests in `services/ai-worker/tests/`

Example:
```python
from typing import Dict, Any
from src.queue.manager import QueueManager

class YourWorker:
    def __init__(self):
        self.queue_manager = QueueManager()
    
    async def process(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        # Your processing logic here
        result = {}
        
        # Save results via API
        await self._save_results(result)
        
        return result
```

### Database Migrations

```bash
# Create migration
cd packages/db
pnpm prisma migrate dev --name your_migration_name

# Apply migration in production
pnpm prisma migrate deploy

# Reset database (development only)
pnpm prisma migrate reset
```

## Testing

### Unit Tests (Frontend)
```bash
cd apps/web
pnpm test              # Run all tests
pnpm test:coverage     # Run with coverage
pnpm test:ui           # Run with UI
```

### Unit Tests (Python)
```bash
cd services/ai-worker
pytest tests/ -v
pytest tests/ --cov=src --cov-report=html
```

### E2E Tests
```bash
cd apps/web
pnpm test:e2e          # Run E2E tests
pnpm test:e2e:ui       # Run with UI
pnpm test:e2e:headed   # Run in headed mode
```

## Performance Monitoring

### Logging

All API requests are automatically logged with:
- Request ID
- Response time
- Status code
- Error details

### Error Tracking

Errors are tracked with:
- Error counts per message
- Error history
- Automatic alerting at threshold (10 occurrences)

### Rate Limiting

API endpoints are rate-limited:
- General API: 100 requests/minute
- Upload: 10 uploads/minute
- Synthesis: 5 requests/minute
- Auth: 5 requests/minute

### Caching

In-memory caching is available:
- User data: 10 minute TTL
- Project data: 5 minute TTL
- Credit balance: 1 minute TTL
- API responses: 2 minute TTL

## Deployment

### Environment Setup

Production requires:
- Production database
- Redis cluster
- S3/R2 storage
- AI worker instances
- Load balancer

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## Contributing

### Code Style

- TypeScript: ESLint + Prettier
- Python: Black + Flake8
- Follow existing code patterns
- Write tests for new features

### Pull Request Process

1. Create feature branch from `develop`
2. Make changes with tests
3. Run tests locally
4. Submit PR with description
5. Address review feedback
6. Merge after approval

### Commit Messages

Follow conventional commits:
- `feat: add new feature`
- `fix: fix bug`
- `docs: update documentation`
- `test: add tests`
- `refactor: refactor code`

## Troubleshooting

### Common Issues

**Prisma client not generated:**
```bash
cd packages/db
pnpm prisma generate
```

**TypeScript errors after schema change:**
```bash
cd packages/db
pnpm prisma generate
cd apps/web
pnpm install
```

**Redis connection refused:**
- Ensure Redis is running: `redis-cli ping`
- Check Redis configuration in `.env`

**AI worker not processing jobs:**
- Check Redis connection
- Verify worker is running
- Check queue configuration

## Support

- **Documentation**: https://docs.reelforge.ai
- **Issues**: GitHub Issues
- **Discord**: https://discord.gg/reelforge
- **Email**: dev-support@reelforge.ai
