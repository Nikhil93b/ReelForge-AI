# ReelForge AI - Detailed Implementation Plan

This document contains the complete step-by-step implementation plan for ReelForge AI, an AI-powered video reel generation MicroSaaS platform.

## Project Overview

**Goal**: Transform long-form videos into viral social media reels using AI automation.

**Target**: Similar to CapCut AI, Opus Clip, Descript but focused specifically on automated social-media reel generation.

**Architecture**: Monorepo with Turborepo, separate AI workers (Python), Next.js frontend, PostgreSQL database.

---

## Sprint 1: Foundation Setup ✅ COMPLETED

### 1.1 Initialize Turborepo Monorepo Structure
- **Root Configuration**
  - Create `package.json` with workspace configuration
  - Create `turbo.json` with build task configurations
  - Create `tsconfig.base.json` for shared TypeScript configuration
  - Create `pnpm-workspace.yaml` or configure npm workspaces
  - Create `.gitignore` with appropriate exclusions

- **Directory Structure**
  ```
  reelforge-ai/
  ├── apps/
  │   └── web/                 # Next.js frontend
  ├── packages/
  │   ├── db/                  # Prisma database
  │   ├── ui/                  # Shared UI components
  │   ├── auth/                # Authentication
  │   ├── queue/               # Queue management
  │   └── storage/             # Storage utilities
  ├── services/
  │   ├── ai-worker/           # Python AI processing
  │   └── render-worker/       # FFmpeg rendering
  └── turbo.json
  ```

### 1.2 Setup Next.js App Router in apps/web
- **Package Configuration**
  - Create `apps/web/package.json` with Next.js, React, TypeScript dependencies
  - Create `apps/web/tsconfig.json` extending base config
  - Create `apps/web/next.config.js` with image optimization settings
  - Create `apps/web/tailwind.config.ts` with custom theme
  - Create `apps/web/postcss.config.js`

- **App Structure**
  - Create `apps/web/src/app/layout.tsx` with root layout
  - Create `apps/web/src/app/page.tsx` with home page
  - Create `apps/web/src/app/globals.css` with Tailwind directives
  - Create `apps/web/src/lib/utils.ts` with utility functions
  - Create `apps/web/src/components/` directory

### 1.3 Configure Tailwind CSS and Shadcn UI Components
- **UI Package Setup**
  - Create `packages/ui/package.json` with Radix UI, class-variance-authority, tailwind-merge
  - Create `packages/ui/tsconfig.json`
  - Create `packages/ui/src/index.ts` for exports

- **Base Components**
  - Create `packages/ui/src/lib/utils.ts` with cn() utility
  - Create `packages/ui/src/components/button.tsx` with variants
  - Create `packages/ui/src/components/card.tsx` (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
  - Create `packages/ui/src/components/input.tsx`
  - Create `packages/ui/src/components/label.tsx`

- **Future Components** (as needed)
  - Select, Dropdown, Dialog, Tabs, Toast, etc.

### 1.4 Setup PostgreSQL Database and Prisma ORM
- **Database Package**
  - Create `packages/db/package.json` with @prisma/client
  - Create `packages/db/tsconfig.json`
  - Create `packages/db/src/index.ts` for exports
  - Create `packages/db/src/client.ts` with PrismaClient singleton

- **Prisma Configuration**
  - Create `packages/db/prisma/schema.prisma`
  - Configure datasource with PostgreSQL provider
  - Define generator for prisma-client-js

### 1.5 Create Prisma Schema for Core Models
- **Authentication Models**
  - `User` - id, name, email, emailVerified, image, password, timestamps
  - `Account` - OAuth provider accounts (Google, GitHub, etc.)
  - `Session` - User sessions
  - `VerificationToken` - Email verification tokens

- **Content Models**
  - `Project` - User projects (name, status, timestamps)
  - `Upload` - Video uploads (filename, url, size, mimeType, status)
  - `RenderJob` - Video rendering jobs (status, config, result, error, timestamps)
  - `ExportFile` - Generated exports (filename, url, size, format)

- **Business Models**
  - `Subscription` - User subscriptions (plan, status, startDate, endDate)
  - `CreditLedger` - Credit transactions (amount, type, description)

### 1.6 Implement Authentication System ✅ COMPLETED
- **Authentication Pages**
  - Sign in page with email/password form
  - Sign up page with name/email/password form
  - Client-side form handling with loading states
  - Error handling and success messages

- **Authentication API Routes**
  - `/api/auth/signup` - User registration endpoint
    - Validates input (name, email, password)
    - Checks for existing user
    - Hashes password with bcrypt (salt rounds: 10)
    - Creates user in PostgreSQL
    - Automatically assigns Starter subscription
    - Adds 5 welcome credits
  - `/api/auth/signin` - User login endpoint
    - Validates email and password
    - Verifies password with bcrypt
    - Generates JWT token (7-day expiry)
    - Returns user data and token

- **Authentication Configuration**
  - NextAuth configuration with JWT strategy
  - Auth callbacks for session management
  - Protected route middleware

- **Security Features**
  - Password hashing with bcrypt
  - JWT token authentication
  - Input validation
  - Error handling

- **Database Integration**
  - PostgreSQL with Prisma ORM
  - User model with authentication fields
  - Automatic subscription creation
  - Automatic credit allocation
  - `Payment` - Payment records (amount, currency, status, provider, providerId)
  - `Notification` - User notifications (type, title, message, read status)
  - `AuditLog` - System audit logs (action, entityType, entityId, metadata, ipAddress, userAgent)

- **Relationships**
  - User hasMany: Account, Session, Project, Upload, RenderJob, ExportFile, Subscription, CreditLedger, Payment, Notification, AuditLog
  - Project hasMany: Upload, RenderJob, ExportFile
  - Upload hasMany: RenderJob
  - RenderJob hasMany: ExportFile

### 1.6 Implement Authentication System with NextAuth.js
- **Auth Package**
  - Create `packages/auth/package.json` with next-auth
  - Create `packages/auth/tsconfig.json`
  - Create `packages/auth/src/index.ts` for exports
  - Create `packages/auth/src/auth.ts` with NextAuth setup
  - Create `packages/auth/src/config.ts` with auth configuration

- **Auth Configuration**
  - Configure session strategy (JWT)
  - Configure callbacks (authorized, session, jwt)
  - Configure pages (signIn, signOut, error, verifyRequest, newUser)
  - Set up provider placeholders (Google, GitHub, Credentials)

- **API Route**
  - Create `apps/web/src/app/api/auth/[...nextauth]/route.ts` with GET and POST handlers

### 1.7 Build Landing Page
- **Navigation**
  - Logo with Video icon
  - Navigation links (Features, Pricing)
  - Get Started button

- **Hero Section**
  - Main headline: "Transform Videos into Viral Reels with AI"
  - Subheadline describing the value proposition
  - CTA buttons (Start Free Trial, Learn More)

- **Features Section**
  - Section header and description
  - 6 feature cards:
    1. AI Subtitles - Speech-to-text with animated captions
    2. Beat Detection - Smart cuts synced to music beats
    3. Scene Detection - AI-powered scene analysis
    4. Smart Cropping - Face tracking and 9:16 conversion
    5. Viral Clip Scoring - AI analysis for engagement prediction
    6. Auto Thumbnails - AI-generated thumbnails

- **Pricing Section**
  - Section header and description
  - 3 pricing tiers:
    1. Starter ($0/month) - 5 credits, 720p, basic features
    2. Pro ($29/month) - 100 credits, 1080p, all AI features, priority support
    3. Enterprise ($99/month) - Unlimited credits, 4K, custom branding, API access

- **Footer**
  - Copyright notice

### 1.8 Configure Environment Variables
- Create `.env.example` with:
  - DATABASE_URL
  - NEXTAUTH_SECRET
  - NEXTAUTH_URL
  - OAuth provider credentials (Google, GitHub)
  - S3/R2 storage credentials
  - Redis URL
  - OpenAI API key
  - Resend API key
  - PostHog analytics

### 1.9 Setup Code Quality Tools
- **ESLint**
  - Create `.eslintrc.json` at root
  - Create `apps/web/.eslintrc.json`
  - Configure rules for TypeScript, Next.js, Prettier

- **Prettier**
  - Create `.prettierrc` with formatting rules
  - Create `.prettierignore` with exclusions

- **Husky & lint-staged**
  - Install husky and lint-staged
  - Create `.lintstagedrc.json` with pre-commit hooks
  - Configure npm prepare script for husky install
  - Initialize git repository

- **Root package.json scripts**
  - Add format, lint:fix, prepare scripts

---

## Sprint 2: Dashboard & Upload System

### 2.1 Build Dashboard UI
- **Dashboard Layout**
  - Create `apps/web/src/app/dashboard/layout.tsx` with sidebar navigation
  - Create sidebar with navigation items (Projects, Uploads, Exports, Settings, Billing)
  - Create header with user profile dropdown

- **Dashboard Home**
  - Create `apps/web/src/app/dashboard/page.tsx`
  - Display quick stats (total projects, credits used, recent activity)
  - Recent projects list
  - Quick action buttons (New Project, Upload Video)

- **Projects Page**
  - Create `apps/web/src/app/dashboard/projects/page.tsx`
  - Project list with status, created date, actions
  - Create project modal/form
  - Delete project functionality

### 2.2 Build Upload System
- **Upload Component**
  - Create drag-and-drop upload zone component
  - File type validation (video formats: mp4, mov, avi, etc.)
  - File size validation (max 2GB)
  - Progress indicator
  - Upload retry logic

- **Project File Upload** ✅ COMPLETED
  - Add audio file upload for songs (MP3, WAV, M4A - max 50MB)
  - Add video clips upload (MP4, MOV, WebM - max 100MB each)
  - Create file upload API route at `/api/upload`
  - Store uploaded files in `public/uploads/{type}/{userId}/` directory
  - Update Project model with `audioUrl` and `videoUrls` fields
  - Display uploaded files with remove option in project creation form

- **Resumable Uploads**
  - Implement chunked upload using tus-js-client or similar
  - Store upload metadata in database
  - Handle pause/resume functionality

- **Storage Integration**
  - Create `packages/storage/package.json`
  - Implement S3/R2 client wrapper
  - Signed URL generation for secure uploads
  - Multipart upload support for large files
  - Configure CORS and bucket policies

- **Upload API Routes**
  - `POST /api/upload/initiate` - Initialize upload, get signed URL
  - `PUT /api/upload/chunk` - Upload chunk
  - `POST /api/upload/complete` - Finalize upload
  - `GET /api/upload/status/:id` - Check upload status

### 2.3 Setup Queue Architecture
- **Queue Package**
  - Create `packages/queue/package.json` with BullMQ
  - Create queue configuration (Redis connection)
  - Define job types (transcription, beat-detection, scene-detection, render)

- **Redis Setup**
  - Configure Redis connection (local or cloud: Upstash, Redis Cloud)
  - Setup Redis for development (Docker or local install)
  - Configure queue worker pools

- **Job Queues**
  - Create transcription queue
  - Create beat detection queue
  - Create scene detection queue
  - Create render queue
  - Implement job priority and retry logic

- **Queue API Routes**
  - `POST /api/jobs/create` - Create new job
  - `GET /api/jobs/status/:id` - Check job status
  - `POST /api/jobs/cancel/:id` - Cancel job

### 2.4 Upload Processing Pipeline
- **Upload Handler**
  - On upload complete, create database record
  - Add job to transcription queue
  - Update upload status to "processing"

- **Job Orchestration**
  - Transcription → Beat Detection → Scene Detection → Render
  - Implement job dependencies
  - Handle job failures and retries
  - Update job status in real-time

---

## Sprint 3: AI Services Integration

### 3.1 Setup AI Worker (Python)
- **AI Worker Structure**
  - Create `services/ai-worker/` directory
  - Initialize Python project with `requirements.txt`
  - Create main worker entry point
  - Setup logging and error handling

- **Core Libraries**
  - `torch` - PyTorch for ML models
  - `torchvision` - Computer vision
  - `torchaudio` - Audio processing
  - `transformers` - Hugging Face models
  - `accelerate` - Model acceleration
  - `librosa` - Audio analysis
  - `opencv-python` - Computer vision
  - `mediapipe` - MediaPipe for face tracking
  - `faster-whisper` - Fast speech-to-text
  - `pyscenedetect` - Scene detection

### 3.2 Implement Whisper Transcription
- **Transcription Service**
  - Create `services/ai-worker/src/transcription/` module
  - Load faster-whisper model
  - Process audio extraction from video using FFmpeg
  - Generate transcript with timestamps
  - Return structured transcript data

- **Transcription Output**
  - Text content
  - Word-level timestamps
  - Speaker identification (if multi-speaker)
  - Language detection
  - Confidence scores

### 3.3 Implement Subtitle Generation
- **Subtitle Engine**
  - Create `services/ai-worker/src/subtitles/` module
  - Convert transcript to subtitle format (SRT, ASS, VTT)
  - Generate animated subtitle metadata
  - Implement word-by-word highlighting
  - Add emoji support
  - Instagram-style caption templates

- **Subtitle Styles**
  - Karaoke style (word-by-word)
  - Block style (sentence-by-sentence)
  - Custom fonts and colors
  - Position and animation options

### 3.4 Implement Beat Detection
- **Beat Detection Service**
  - Create `services/ai-worker/src/beat_detection/` module
  - Use librosa for audio analysis
  - Detect BPM (beats per minute)
  - Generate beat timestamps
  - Detect drops and transitions
  - Return beat data with confidence scores

- **Beat Analysis**
  - Onset detection
  - Tempo estimation
  - Beat tracking
  - Downbeat detection
  - Musical structure analysis

### 3.5 Implement Scene Detection
- **Scene Detection Service**
  - Create `services/ai-worker/src/scene_detection/` module
  - Use PySceneDetect for scene changes
  - Detect cuts and transitions
  - Analyze motion levels
  - Detect static vs dynamic scenes
  - Return scene boundaries with timestamps

- **Scene Analysis**
  - Content-aware scene detection
  - Fade detection
  - Threshold-based detection
  - Motion-based detection

---

## Sprint 4: Rendering Pipeline

### 4.1 Setup Render Worker (Python/FFmpeg)
- **Render Worker Structure**
  - Create `services/render-worker/` directory
  - Initialize Python project with `requirements.txt`
  - Create main render worker entry point
  - Setup FFmpeg integration

- **Core Libraries**
  - `ffmpeg-python` - FFmpeg Python wrapper
  - `opencv-python` - Video processing
  - `numpy` - Numerical computing

### 4.2 Implement Video Processing
- **FFmpeg Operations**
  - Extract audio from video
  - Cut video clips based on timestamps
  - Merge multiple clips
  - Resize to 9:16 aspect ratio (1080x1920)
  - Normalize audio levels
  - Add audio fade in/out
  - Export to MP4 with H.264 codec

- **Smart Cropping**
  - Face detection using OpenCV/MediaPipe
  - Face tracking throughout video
  - Intelligent crop to keep faces in frame
  - Smooth camera movements
  - Auto-zoom on faces

### 4.3 Implement Beat Sync Engine
- **Beat Sync Service**
  - Create `services/render-worker/src/beat_sync/` module
  - Align video cuts with beat timestamps
  - Apply transitions on beats
  - Sync visual effects to music
  - Implement smooth transitions between clips

- **Transitions**
  - Cut on beat
  - Crossfade
  - Zoom transition
  - Slide transition
  - Custom transition effects

### 4.4 Implement Subtitle Rendering
- **Subtitle Overlay**
  - Use FFmpeg to burn subtitles into video
  - Support ASS subtitle format for advanced styling
  - Position subtitles appropriately for 9:16
  - Ensure readability
  - Add text shadows and backgrounds

### 4.5 Implement Export Generation
- **Export Service**
  - Create `services/render-worker/src/export/` module
  - Generate final MP4 file
  - Upload to storage (S3/R2)
  - Create database record for export
  - Update render job status to completed
  - Notify user via email/notification

- **Export Options**
  - Quality settings (720p, 1080p, 4K)
  - Format options (MP4, MOV)
  - Bitrate control
  - Custom watermarks

---

## Sprint 5: SaaS Features

### 5.1 Build Subscription Management
- **Subscription UI**
  - Create subscription page in dashboard
  - Display current plan and usage
  - Upgrade/downgrade options
  - Payment history
  - Billing information management

- **Subscription Logic**
  - Implement plan tiers (Starter, Pro, Enterprise)
  - Handle subscription lifecycle (create, update, cancel)
  - Track subscription status (active, past_due, canceled)
  - Grace period handling

### 5.2 Implement Credit System
- **Credit Management**
  - Credit allocation based on plan
  - Credit deduction on render job completion
  - Credit ledger for transaction history
  - Credit refill/purchase flow
  - Credit expiration handling

- **Credit API**
  - `GET /api/credits/balance` - Get user credit balance
  - `GET /api/credits/history` - Get credit transaction history
  - `POST /api/credits/purchase` - Purchase additional credits

### 5.3 Integrate Payment Gateway
- **Stripe Integration**
  - Create Stripe checkout sessions
  - Handle webhooks for payment success/failure
  - Manage customer subscriptions
  - Handle invoices and receipts

- **Razorpay Integration** (India)
  - Alternative payment provider for India
  - INR support
  - UPI integration

- **Payment Flow**
  - Checkout page
  - Payment confirmation
  - Receipt generation
  - Failed payment handling

### 5.4 Build Admin Panel
- **Admin Dashboard**
  - Create `apps/web/src/app/admin/` directory
  - Admin authentication (role-based access)
  - User management (list, view, edit, ban)
  - Subscription tracking
  - Failed job monitoring
  - Analytics dashboard
  - Render logs viewer

- **Admin Features**
  - User search and filtering
  - Manual credit allocation
  - Subscription override
  - System health monitoring
  - Error rate tracking

---

## Sprint 6: Production Hardening

### 6.1 Setup Monitoring & Error Tracking
- **Sentry Integration**
  - Install Sentry SDK
  - Configure error tracking
  - Set up performance monitoring
  - Configure alerts for critical errors
  - Track user sessions

- **PostHog Analytics**
  - Install PostHog SDK
  - Track user events (uploads, renders, conversions)
  - Funnel analysis
  - Retention tracking
  - Feature usage analytics

### 6.2 Setup Testing
- **Unit Tests**
  - Install Jest
  - Write tests for business logic
  - Test utility functions
  - Test database operations

- **Integration Tests**
  - Install React Testing Library
  - Test React components
  - Test API routes
  - Test authentication flow

- **E2E Tests**
  - Install Playwright
  - Write E2E test scenarios
  - Test critical user flows
  - Test cross-browser compatibility

### 6.3 Setup CI/CD Pipeline
- **GitHub Actions**
  - Create `.github/workflows/` directory
  - Setup lint workflow
  - Setup type check workflow
  - Setup test workflow
  - Setup build workflow
  - Setup deploy workflow

- **Deployment Pipeline**
  - Automated testing on PR
  - Build artifacts
  - Deploy to staging on merge to main
  - Deploy to production on manual approval

### 6.4 Performance Optimization
- **Frontend Optimization**
  - Code splitting
  - Lazy loading
  - Image optimization
  - Bundle size analysis
  - Caching strategy

- **Backend Optimization**
  - Database query optimization
  - Index optimization
  - Caching layer (Redis)
  - Queue optimization
  - Worker scaling

- **CDN Integration**
  - Static asset CDN
  - Video CDN for exports
  - Geographic distribution

### 6.5 Security Hardening
- **Security Measures**
  - Rate limiting on API routes
  - Input validation and sanitization
  - SQL injection prevention
  - XSS prevention
  - CSRF protection
  - Secure headers (CSP, HSTS)
  - Dependency vulnerability scanning

- **Authentication Security**
  - Secure session management
  - HTTP-only cookies
  - JWT token rotation
  - Password hashing (bcrypt)
  - Multi-factor authentication (future)

### 6.6 Deployment Setup
- **Frontend Deployment**
  - Deploy to Vercel
  - Configure environment variables
  - Setup custom domain
  - Configure SSL

- **Workers Deployment**
  - Deploy to Railway or Render
  - Configure environment variables
  - Setup auto-scaling
  - Health checks

- **Database Deployment**
  - Deploy to Supabase or Neon
  - Setup backups
  - Configure connection pooling
  - Migration management

---

## Future AI Features (Post-MVP)

### Phase 2: Advanced AI
- AI hook detection
- Viral clip scoring
- AI caption enhancement (Llama 3, Gemma, Mistral)
- Auto thumbnail generation with Stable Diffusion

### Phase 3: Generative AI
- AI B-roll generation (Stable Video Diffusion, AnimateDiff)
- AI motion effects
- AI avatar overlays
- AI-generated transitions

### Phase 4: Full AI Generation
- Fully AI-generated reels
- Prompt-to-reel generation
- AI editing agents

---

## GPU Requirements

### Development
- Local CPU for initial development
- Test with small video samples

### Production
- NVIDIA CUDA GPU required
- Recommended: RTX 3060+ minimum
- High-end: RTX 4090 for faster processing
- Cloud options: RunPod, Vast.ai, Lambda Labs

---

## Technology Stack Summary

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI (Radix UI)
- **State Management**: React Context / Zustand (future)
- **Forms**: React Hook Form (future)

### Backend
- **API**: Next.js API Routes
- **Authentication**: NextAuth.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Queue**: BullMQ (Redis)
- **Storage**: S3 / R2 (Cloudflare)

### AI Services (Python)
- **Speech-to-Text**: OpenAI Whisper (faster-whisper)
- **Beat Detection**: Librosa
- **Scene Detection**: PySceneDetect
- **Computer Vision**: OpenCV, MediaPipe
- **Video Processing**: FFmpeg

### Infrastructure
- **Monorepo**: Turborepo
- **Package Manager**: npm
- **CI/CD**: GitHub Actions
- **Deployment**: Vercel (frontend), Railway/Render (workers), Supabase/Neon (database)
- **Monitoring**: Sentry (errors), PostHog (analytics)
- **Email**: Resend

---

## Development Workflow

### Branch Strategy
- `main` - Production
- `develop` - Development
- `feature/*` - Feature branches
- `bugfix/*` - Bug fixes

### Commit Conventions
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

### Code Review Process
- All PRs require review
- At least one approval required
- CI/CD must pass
- No merge conflicts

---

## Success Metrics

### Technical Metrics
- Build time < 5 minutes
- Page load time < 2 seconds
- API response time < 200ms
- Video processing time < 5 minutes per minute of video
- 99.9% uptime

### Business Metrics
- User conversion rate > 5%
- Free to paid conversion > 10%
- User retention (30-day) > 40%
- Average session time > 10 minutes

---

## Risk Mitigation

### Technical Risks
- **GPU availability**: Use cloud GPU providers with auto-scaling
- **Video processing failures**: Implement retry logic and fallback
- **Queue bottlenecks**: Implement worker scaling and priority queues
- **Database performance**: Use connection pooling and caching

### Business Risks
- **Cost overruns**: Monitor GPU usage and implement cost controls
- **Competition**: Focus on unique AI features and user experience
- **User churn**: Implement onboarding and engagement features

---

This implementation plan provides a comprehensive roadmap for building ReelForge AI from foundation to production-ready SaaS platform.
