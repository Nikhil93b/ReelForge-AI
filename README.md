# ReelForge AI

AI-Powered Video Reel Generation MicroSaaS - Transform your videos into viral social media reels with AI.

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Monorepo**: Turborepo
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS + Shadcn UI
- **Authentication**: NextAuth.js
- **Architecture**: Feature-based monorepo with separate AI workers

## Project Structure

```
reelforge-ai/
├── apps/
│   └── web/                 # Next.js frontend application
├── packages/
│   ├── db/                  # Prisma database schema and client
│   ├── ui/                  # Shared UI components (Shadcn)
│   ├── auth/                # Authentication configuration
│   ├── queue/               # Queue management (future)
│   └── storage/             # Storage utilities (future)
├── services/
│   ├── ai-worker/           # Python AI processing worker (future)
│   └── render-worker/       # FFmpeg rendering worker (future)
└── turbo.json               # Turborepo configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database URL and other secrets.

4. Set up the database:
   ```bash
   npm run --workspace=@reelforge/db generate
   npm run --workspace=@reelforge/db push
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run linter
- `npm run format` - Format code with Prettier
- `npm run clean` - Clean build artifacts

### Package Scripts

Each package has its own scripts:

- **@reelforge/db**: `generate`, `push`, `studio`
- **@reelforge/ui**: `lint`, `clean`
- **@reelforge/auth**: `lint`, `clean`

## Features (Sprint 1 - Completed)

✅ Turborepo monorepo setup
✅ Next.js App Router with TypeScript
✅ Tailwind CSS + Shadcn UI components
✅ PostgreSQL database with Prisma
✅ Authentication system with NextAuth.js
✅ Landing page with hero, features, and pricing
✅ Code quality tools (ESLint, Prettier, Husky)

## Future Roadmap

### Sprint 2
- Dashboard UI
- Upload system with resumable uploads
- Storage integration (S3/R2)
- Queue architecture (Redis/BullMQ)

### Sprint 3
- AI services integration
- Whisper transcription
- Subtitle generation
- Scene detection

### Sprint 4
- FFmpeg rendering pipeline
- Beat sync engine
- Transitions and effects
- Export generation

### Sprint 5
- SaaS features
- Subscription management
- Credit system
- Billing integration
- Admin panel

### Sprint 6
- Production hardening
- Monitoring (Sentry)
- Analytics (PostHog)
- CI/CD pipelines
- Performance optimization

## AI Architecture

The application uses a separate AI worker architecture:

1. **Frontend** (Next.js) - User interface and API routes
2. **API Layer** - Handles requests and queues jobs
3. **Queue System** (Redis/BullMQ) - Manages async processing
4. **AI Worker** (Python) - Processes transcription, beat detection, scene detection
5. **Render Worker** (Python/FFmpeg) - Handles video rendering and export

## Database Schema

The database includes models for:
- User authentication (User, Account, Session)
- Projects and uploads
- Render jobs and exports
- Subscriptions and credits
- Payments and notifications
- Audit logs

## License

Proprietary - All rights reserved
