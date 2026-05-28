# ReelForge AI

AI-Powered Video Reel Generation MicroSaaS - Transform your videos into viral social media reels with AI.

## Overview

ReelForge AI is a comprehensive platform that uses artificial intelligence to automatically analyze audio beats, process video content, and synchronize transitions to create professional-looking video reels. The platform features a modern Next.js frontend, Python-based AI workers, and a robust queue system for scalable processing.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Radix UI
- **Backend**: Python 3.11, FastAPI, BullMQ with Redis
- **Database**: PostgreSQL with Prisma ORM
- **Storage**: S3/Cloudflare R2 compatible
- **Queue**: Redis with BullMQ for job processing
- **Authentication**: JWT-based authentication
- **Testing**: Vitest (frontend), Pytest (Python), Playwright (E2E)
- **CI/CD**: GitHub Actions

## Project Structure

```
ReelEditor/
├── apps/
│   └── web/                      # Next.js frontend application
│       ├── src/
│       │   ├── app/              # Next.js app directory (API routes, pages)
│       │   ├── components/       # React components
│       │   ├── lib/              # Utility libraries (logging, caching, etc.)
│       │   └── test/             # Unit tests
│       ├── tests/                # E2E tests
│       └── package.json
├── packages/
│   ├── db/                       # Prisma database schema and client
│   ├── storage/                  # S3/R2 storage client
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

## Quick Start

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 15+
- Redis 7+
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-org/ReelEditor.git
cd ReelEditor
```

2. **Install dependencies**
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

3. **Set up environment variables**

Create `.env` files in the following locations:

**apps/web/.env:**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/reelforge"
NEXTAUTH_SECRET="your-secret-key-here"
QUEUE_REDIS_URL="redis://localhost:6379"
S3_REGION="us-east-1"
S3_BUCKET_NAME="reelforge-uploads"
S3_ACCESS_KEY_ID="your-access-key"
S3_SECRET_ACCESS_KEY="your-secret-key"
AI_WORKER_URL="http://localhost:8000"
```

**services/ai-worker/.env:**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/reelforge"
REDIS_URL="redis://localhost:6379"
STORAGE_REGION="us-east-1"
STORAGE_BUCKET_NAME="reelforge-uploads"
STORAGE_ACCESS_KEY_ID="your-access-key"
STORAGE_SECRET_ACCESS_KEY="your-secret-key"
API_URL="http://localhost:3000"
```

4. **Set up the database**
```bash
cd packages/db
pnpm prisma generate
pnpm prisma migrate dev
```

5. **Start development servers**

**Terminal 1 - Frontend:**
```bash
cd apps/web
pnpm dev
```

**Terminal 2 - AI Worker:**
```bash
cd services/ai-worker
python -m src.main
```

6. **Open the application**
Navigate to [http://localhost:3000](http://localhost:3000)

## Documentation

- [API Documentation](./docs/API.md) - Complete API reference
- [User Guide](./docs/USER_GUIDE.md) - Getting started guide for users
- [Developer Guide](./docs/DEVELOPER_GUIDE.md) - Setup and architecture
- [API Examples](./docs/API_EXAMPLES.md) - Code examples in multiple languages
- [Deployment Guide](./docs/DEPLOYMENT.md) - Production deployment instructions
- [Environment Variables](./docs/ENVIRONMENT_VARIABLES.md) - Configuration reference
- [Troubleshooting Guide](./docs/TROUBLESHOOTING.md) - Common issues and solutions

## Development

### Running Tests

```bash
# Frontend unit tests
cd apps/web
pnpm test

# Frontend E2E tests
pnpm test:e2e

# Python unit tests
cd services/ai-worker
pytest tests/
```

### Code Quality

```bash
# Linting
cd apps/web
pnpm lint

# Type checking
pnpm tsc --noEmit

# Formatting
pnpm format
```

## Features

### Completed Features

**Sprint 1: Foundation** ✅
- Turborepo monorepo setup
- Next.js 14 with App Router
- TypeScript configuration
- Tailwind CSS + Radix UI
- PostgreSQL with Prisma ORM
- JWT authentication system
- Landing page with hero, features, pricing

**Sprint 2: Core Functionality** ✅
- User dashboard UI
- Project creation and management
- File upload system
- Storage integration (S3/R2)
- Queue architecture (Redis/BullMQ)

**Sprint 3: AI Services** ✅
- AI worker architecture
- Beat detection worker
- Video analysis worker
- Shot selection worker
- Transition synchronization worker
- Pipeline orchestrator

**Sprint 4: Synthesis** ✅
- Synthesis API endpoint
- Render job tracking
- Status polling system
- Email notifications
- Progress reporting

**Sprint 5: SaaS Features** ✅
- Credit system
- Credit ledger
- Credit deduction on synthesis
- User credit balance API

**Sprint 6: Integration** ✅
- AI worker orchestration
- Save API endpoints for analysis results
- Configuration management
- API route integration

**Sprint 7: Polish** ✅
- UI improvements
- Error handling
- Input validation
- Responsive design

**Sprint 8: Testing & Deployment** ✅
- Vitest setup for frontend
- Pytest setup for Python
- Unit tests for API endpoints
- Unit tests for AI workers
- Unit tests for queue system
- E2E tests with Playwright
- CI/CD pipeline with GitHub Actions

**Sprint 9: Production Hardening** ✅
- Performance monitoring and logging
- Error tracking and alerting
- API rate limiting
- Database query optimization
- Caching strategy
- Health check endpoints
- Graceful shutdown
- Environment-specific configuration

**Sprint 10: Documentation** ✅
- API documentation
- User guide
- Developer guide
- API examples
- Deployment guide
- Environment variables reference
- Troubleshooting guide

## AI Architecture

The application uses a distributed worker architecture:

1. **Frontend** (Next.js) - User interface and API routes
2. **API Layer** - Handles requests, authentication, rate limiting
3. **Queue System** (Redis/BullMQ) - Manages async job processing
4. **AI Worker** (Python) - Processes audio analysis, video analysis, shot selection, transition sync
5. **Orchestrator** - Manages the synthesis pipeline workflow

## Database Schema

Core models include:
- User, Account, Session (authentication)
- Project, Upload (project management)
- RenderJob (synthesis jobs)
- CreditLedger (credit transactions)
- AudioAnalysis, VideoAnalysis, ShotSelection, TransitionTimeline (AI results)

## Production Readiness

The application includes production-ready features:
- Comprehensive logging and performance monitoring
- Error tracking with automatic alerting
- Rate limiting to prevent abuse
- Database query optimization
- In-memory caching with TTL
- Health check endpoints
- Graceful shutdown handling
- Environment-specific configuration
- CI/CD pipeline with automated testing

## License

Proprietary - All rights reserved

## Support

- **Documentation**: [docs/](./docs/)
- **Issues**: GitHub Issues
- **Email**: support@reelforge.ai
