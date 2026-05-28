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

### 2.1 Build Dashboard UI ✅ COMPLETED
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

### 2.2 Build Upload System ✅ COMPLETED
- **Upload Component**
  - Create drag-and-drop upload zone component
  - File type validation (video formats: mp4, mov, avi, etc.)
  - File size validation (max 2GB)
  - Progress indicator
  - Upload retry logic

- **Project File Upload** ✅ COMPLETED
  - Add audio file upload for songs (MP3, WAV, M4A - max 50MB)
    - Client-side validation for audio file formats
    - Client-side validation for file size (50MB limit)
    - Display audio file name and size after upload
    - Remove button to delete uploaded audio
    - Error handling for invalid audio files
  - Add video clips upload (MP4, MOV, WebM - max 100MB each)
    - Client-side validation for video file formats
    - Client-side validation for file size (100MB per clip)
    - Maximum 10 video clips per project
    - Display video clips in horizontal gallery with thumbnails
    - Show clip name and size for each uploaded clip
    - Remove button for each individual clip
    - "+" button to add more clips (up to 10)
    - Display clip count (e.g., "3/10 clips uploaded")
    - Error handling for invalid video files
  - Create file upload API route at `/api/upload`
    - Handle multipart form data
    - Validate file type and size on server
    - Store files in secure storage (S3/R2 or local storage)
    - Return file URL and metadata
    - Error handling with proper status codes
  - Store uploaded files in `public/uploads/{type}/{userId}/` directory (or S3/R2)
  - Update Project model with `audioUrl` and `videoUrls` fields
  - Display uploaded files with remove option in project creation form
  - Implement drag-and-drop functionality for both audio and video uploads
    - Visual feedback on drag over (border color change, background highlight)
    - Handle drop events and process files
    - Prevent default browser behavior for drag/drop
  - File validation:
    - Audio formats: audio/mpeg, audio/wav, audio/m4a, audio/mp3, audio/x-m4a
    - Video formats: video/mp4, video/quicktime, video/webm, video/x-msvideo
    - Size limits enforced client-side and server-side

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

### 2.5 Build Project Creation & AI Configuration UI ✅ COMPLETED
- **Project Creation Page** (`apps/web/src/app/dashboard/projects/new/page.tsx`)
  - Two-column layout (65% left workspace, 35% right preview sidebar)
  - Project name input field (required, max 100 characters)
    - Character counter display
    - Validation on synthesis start
  - **Step 1: Audio Upload Zone**
    - Drag-and-drop zone with visual feedback
    - Click to browse file system
    - Accepts MP3, WAV, M4A formats (max 50MB)
    - Client-side validation for file format and size
    - Display uploaded file with name, size, and remove button
    - Music icon for audio files
    - Error messages for invalid files
  - **Step 2: Video Upload & Gallery**
    - Drag-and-drop zone for initial upload
    - Accepts MP4, MOV, WebM formats (max 100MB per clip)
    - Client-side validation for file format and size
    - Maximum 10 video clips per project
    - Horizontal gallery display of uploaded clips
    - Each clip shows thumbnail (placeholder for now), name, and size
    - Hover reveals delete button for each clip
    - "+" button to add more clips (visible until 10 clips)
    - Clip count display (e.g., "3/10 clips uploaded")
    - Error messages for invalid files or exceeding limits
  - **Step 3: AI Configuration**
    - Toggle switch: "Enable Beat Detection Sync" (default: on)
      - Syncs video cuts to music beats automatically
      - Disabled during synthesis
    - Toggle switch: "Use AI Suggested Transitions" (default: on)
      - Let AI choose optimal transition effects
      - Disabled during synthesis
    - Large textarea: "AI Instructions (Optional)"
      - Placeholder with example prompt
      - Character limit (e.g., 500 characters)
      - Disabled during synthesis
      - Example prompt: "e.g., Edit these clips to the main beat of the song. Use slow-motion on the sunset clip during the crescendo. Add dynamic light leaks and whip-pan transitions..."
  - **Bottom Status Bar** (sticky at bottom of workspace)
    - Real-time status indicators with icons:
      - "Audio Analyzed" (Clock icon → CheckCircle when complete)
      - "Video Clips Processed" (Clock icon → CheckCircle when complete)
      - "AI Synthesis in Progress/Complete/Pending" (Clock → spinning Clock → CheckCircle)
    - Status colors: gray (pending), blue (in-progress), green (completed)
    - Action buttons:
      - "Start Synthesis" button (disabled until files uploaded)
      - "Synthesizing..." button (disabled, shown during processing)
      - "Cancel" button (only shown during synthesis)
  - **Right Sidebar: Preview & Options** (sticky)
    - Video player placeholder (aspect ratio 9:16)
      - Shows "Synthesizing Reel Preview (Visible after Generation)" during synthesis
      - Shows "Reel Ready!" when complete
      - Actual HTML5 video player when reel URL is available
      - Native video controls (play, pause, timeline, volume)
    - Download button: "Download Reel (MP4)"
      - Download icon
      - Disabled until synthesis complete
      - Downloads generated reel as MP4 file
      - Uses project name as filename
    - Social share section: "Publish to Socials"
      - Three platform buttons: TikTok, Instagram Reels, YouTube Shorts
      - Brand icons for each platform
      - Disabled until synthesis complete
      - Opens share dialog/platform upload when clicked
- **State Management**
  - Project name state with validation
  - Audio file state (file object, URL, uploading status)
  - Video files state (array of file objects, URLs, uploading status)
  - AI configuration states (beat detection toggle, AI transitions toggle, prompt text)
  - Synthesis state (isSynthesizing boolean)
  - Processing status object (audioAnalyzed, videoProcessed, aiSynthesis status)
  - Project ID state (for API calls)
  - Reel URL state (for download and preview)
  - Drag-over states for visual feedback
  - Error state for user feedback
- **API Integration**
  - `POST /api/projects` - Create project with name, audio URL, video URLs, AI config
    - Returns project ID
  - `POST /api/projects/{id}/synthesize` - Start synthesis process
    - Updates project status to "processing"
    - Creates render job
    - Triggers AI worker (simulated for now)
  - `GET /api/projects/{id}/status` - Poll synthesis status
    - Returns status (pending, processing, completed, failed)
    - Returns reel URL when complete
    - Polling interval: 2 seconds
  - `POST /api/projects/{id}/share` - Share to social platforms
    - Accepts platform and reel URL
    - Returns share URL or success message
- **Error Handling**
  - Client-side validation before API calls
  - Try-catch blocks for all async operations
  - User-friendly error messages
  - Console.error logging for debugging
  - Graceful failure handling
  - Status reset on cancellation
- **File Upload API Routes**
  - `POST /api/upload` - Handle file uploads
    - Validate file type and size
    - Store file (local or S3/R2)
    - Return file URL and metadata
    - Error handling with proper status codes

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

### 3.2 Implement Audio Analysis & Beat Detection (Core to Reel Generation)
- **Audio Analysis Service**
  - Create `services/ai-worker/src/audio_analysis/` module
  - Load audio file from uploaded URL
  - Extract audio features using librosa:
    - Beat detection and BPM (beats per minute) calculation
    - Onset detection (note/beat start times)
    - Downbeat detection (first beat of each measure)
    - Tempo estimation
    - Musical structure analysis (intro, verse, chorus, bridge, outro)
    - Energy level calculation (low, medium, high sections)
    - Frequency analysis (bass, mids, highs)
  - Return structured beat data:
    ```json
    {
      "bpm": 120,
      "beats": [0.5, 1.0, 1.5, 2.0, ...],
      "downbeats": [0.0, 2.0, 4.0, ...],
      "onsets": [0.25, 0.75, 1.25, ...],
      "energy_levels": [
        {"start": 0, "end": 5, "level": "low"},
        {"start": 5, "end": 15, "level": "high"},
        ...
      ],
      "structure": [
        {"type": "intro", "start": 0, "end": 10},
        {"type": "verse", "start": 10, "end": 30},
        {"type": "chorus", "start": 30, "end": 50},
        ...
      ]
    }
    ```
  - Upload beat data to API endpoint
  - Update project status with audio analysis complete

- **Beat Detection Algorithm Details**
  - Use librosa's beat tracking algorithm:
    - `librosa.beat.beat_track()` for beat detection
    - `librosa.onset.onset_detect()` for onset detection
    - `librosa.tempo.tempo()` for tempo estimation
  - Detect musical sections:
    - Analyze energy changes to identify sections
    - Use self-similarity matrix for structure detection
    - Identify chorus vs verse patterns
  - Calculate confidence scores for each beat
  - Handle different music genres (EDM, hip-hop, pop, etc.)

- **Optional: Speech-to-Text Transcription** (for subtitle generation)
  - Create `services/ai-worker/src/transcription/` module
  - Load faster-whisper model (base or small for speed)
  - Extract audio from video if needed
  - Generate transcript with timestamps
  - Return word-level timing for karaoke-style subtitles
  - Language detection (optional)
  - Store transcription data for rendering

### 3.3 Implement Video Clip Analysis & Shot Selection
- **Video Analysis Service**
  - Create `services/ai-worker/src/video_analysis/` module
  - Load video clips from uploaded URLs
  - Analyze each clip for:
    - Scene detection (shot boundaries)
    - Motion analysis (static vs dynamic shots)
    - Face detection (presence of faces)
    - Brightness/contrast analysis
    - Color grading analysis
    - Framing analysis (rule of thirds, center focus)
    - Energy level (action vs calm)
  - Generate clip metadata:
    ```json
    {
      "clips": [
        {
          "url": "clip1.mp4",
          "duration": 5.2,
          "scenes": [
            {"start": 0, "end": 2.5, "type": "static"},
            {"start": 2.5, "end": 5.2, "type": "dynamic"}
          ],
          "has_faces": true,
          "face_count": 2,
          "brightness": "medium",
          "motion": "low",
          "energy": "calm"
        },
        ...
      ]
    }
    ```
  - Upload clip analysis data to API

- **Shot Selection Algorithm** (AI-powered)
  - Create `services/ai-worker/src/shot_selection/` module
  - Analyze prompt for context (e.g., "use slow-motion on sunset clip")
  - Match clips to prompt using NLP/keyword matching
  - Score clips based on:
    - Relevance to prompt keywords
    - Visual quality (brightness, focus, stability)
    - Energy level match with beat
    - Face presence (if requested)
    - Motion level (action shots for high energy beats)
  - Select optimal shots for each beat/section:
    - High energy sections → dynamic shots
    - Low energy sections → static/calm shots
    - Chorus sections → best/most engaging shots
    - Drop/transitions → transition-friendly shots
  - Generate shot sequence with timestamps:
    ```json
    {
      "shot_sequence": [
        {
          "clip_url": "clip2.mp4",
          "start_time": 1.5,
          "end_time": 2.5,
          "beat_index": 0,
          "transition": "cut",
          "effect": "none"
        },
        {
          "clip_url": "clip1.mp4",
          "start_time": 3.0,
          "end_time": 4.0,
          "beat_index": 1,
          "transition": "crossfade",
          "effect": "slow_motion"
        },
        ...
      ]
    }
    ```

- **Prompt Understanding**
  - Parse user prompt for specific instructions:
    - "slow-motion" → apply slow motion effect
    - "zoom" → apply zoom effect
    - "whip-pan" → apply whip-pan transition
    - "light leaks" → add light leak overlay
    - "sunset clip" → prefer clips with warm colors
    - "crescendo" → match with high-energy sections
  - Use keyword matching and NLP techniques
  - Map instructions to rendering parameters
  - Apply instructions during shot selection and rendering

### 3.4 Implement Transition Synchronization
- **Transition Engine**
  - Create `services/ai-worker/src/transitions/` module
  - Map beat timestamps to transition points
  - Select transitions based on:
    - Beat strength (strong beats → hard cuts)
    - Energy level (high energy → dynamic transitions)
    - Musical section (chorus → flash/zoom transitions)
    - User preference (if AI suggested transitions enabled)
  - Transition types:
    - **Cut** - Instant cut on beat (most common)
    - **Crossfade** - Smooth fade between clips
    - **Zoom** - Zoom in/out on beat
    - **Whip-pan** - Quick pan motion
    - **Flash** - White flash on strong beats
    - **Glitch** - Digital glitch effect
    - **Dissolve** - Slow dissolve
  - Generate transition timeline:
    ```json
    {
      "transitions": [
        {
          "at_time": 2.0,
          "type": "cut",
          "duration": 0.1
        },
        {
          "at_time": 4.0,
          "type": "crossfade",
          "duration": 0.5
        },
        {
          "at_time": 6.0,
          "type": "zoom",
          "duration": 0.3,
          "direction": "in"
        }
      ]
    }
    ```

- **Beat-Synced Effects**
  - Apply visual effects on beats:
    - Flash overlay on strong beats
    - Scale/bounce on every beat
    - Color grade changes on section changes
    - Speed ramping (slow-mo then normal speed)
  - Sync effects to beat timestamps
  - Configure effect intensity based on beat strength

### 3.5 Implement Video Rendering Pipeline
- **Render Service**
  - Create `services/render-worker/src/render/` module
  - Download video clips from storage
  - Load audio file
  - Load beat data, shot sequence, and transition timeline
  - Process video using FFmpeg/moviepy:
    1. Extract and trim clips based on shot sequence
    2. Resize all clips to 9:16 aspect ratio (1080x1920)
    3. Apply smart cropping (face-aware if faces detected)
    4. Apply transitions between clips
    5. Apply effects (slow-mo, zoom, etc.)
    6. Add audio track
    7. Sync video cuts to beats
    8. Export final video
  - Upload rendered video to storage
  - Update project status to completed
  - Return video URL

- **Smart Cropping**
  - Detect faces in each frame using MediaPipe
  - Track faces across the shot
  - Calculate optimal crop region to keep faces centered
  - Apply smooth pan/zoom to follow faces
  - Fallback to center crop if no faces
  - Maintain subject focus throughout clip

- **Quality Settings**
  - Resolution options: 720p, 1080p, 4K
  - Bitrate control:
    - 720p: 3-5 Mbps
    - 1080p: 8-12 Mbps
    - 4K: 20-30 Mbps
  - Codec: H.264 (H.265 optional for 4K)
  - Audio codec: AAC
  - Audio bitrate: 128-192 kbps

- **Export Options**
  - Format: MP4 (primary), MOV (optional)
  - Quality presets: Low, Medium, High, Ultra
  - Watermark option (for free tier)
  - Custom branding (Enterprise tier)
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

### 3.6 Implement AI Workflow Orchestration
- **Orchestration Service**
  - Create `services/ai-worker/src/orchestration/` module
  - Coordinate the complete AI pipeline:
    1. Audio Analysis (beat detection)
    2. Video Analysis (clip metadata)
    3. Shot Selection (AI-powered based on prompt and beats)
    4. Transition Synchronization (sync to beats)
    5. Video Rendering (final output)
  - Handle job dependencies (each step depends on previous)
  - Implement retry logic for failed steps
  - Update project status at each milestone
  - Error handling with rollback capability
- **Workflow Steps**:
  1. **Initialize**: Load project data, download files
  2. **Audio Analysis**: Detect beats, analyze structure (~10-30 seconds)
  3. **Video Analysis**: Analyze clips for metadata (~30-60 seconds per clip)
  4. **Shot Selection**: Select optimal shots based on AI (~5-10 seconds)
  5. **Transition Planning**: Generate transition timeline (~2-5 seconds)
  6. **Rendering**: Process video with FFmpeg (~30-120 seconds depending on length)
  7. **Finalize**: Upload video, update status, notify user
- **Status Updates**:
  - Update project status at each step
  - Send WebSocket/polling updates to frontend
  - Log progress for debugging
  - Handle timeout and cancellation

---

## Sprint 4: Rendering Infrastructure

### 4.1 Setup Render Worker (Python/FFmpeg) ✅ COMPLETED
- **Render Worker Structure**
  - Create `services/render-worker/` directory
  - Initialize Python project with `requirements.txt`
  - Create main render worker entry point
  - Setup FFmpeg integration
  - Docker configuration for deployment

- **Core Libraries**
  - `ffmpeg-python` - FFmpeg Python wrapper
  - `opencv-python` - Video processing
  - `numpy` - Numerical computing
  - `mediapipe` - Face detection and tracking
  - `moviepy` - Video editing operations

### 4.2 Implement Video Processing ✅ COMPLETED
- **FFmpeg Operations**
  - Extract audio from video
  - Cut video clips based on timestamps
  - Merge multiple clips
  - Resize to 9:16 aspect ratio (1080x1920)
  - Normalize audio levels
  - Add audio fade in/out
  - Export to MP4 with H.264 codec
  - Get video duration and metadata

- **Smart Cropping** ✅ COMPLETED
  - Face detection using MediaPipe
  - Face tracking throughout video
  - Intelligent crop to keep faces in frame
  - Smooth camera movements
  - Auto-zoom on faces
  - Center crop fallback when no faces

### 4.3 Implement Storage & Download ✅ COMPLETED
- **Download Functionality**
  - Frontend download handler creates blob URL
  - Triggers browser download with project name
  - Supports MP4 format
  - Error handling for download failures
- **Storage Integration**
  - Local file storage for development
  - S3/R2 integration for production
  - Signed URL generation for secure access
  - File cleanup after download (optional)

---

## Sprint 5: API Integration & Testing

### 5.1 Complete API Endpoints ✅ COMPLETED
- **Project Management API**
  - `POST /api/projects` - Create project with audio, video, AI config
    - Validates project name
    - Validates audio and video URLs
    - Stores AI configuration (beat detection, transitions, prompt)
    - Returns project ID
  - `GET /api/projects` - List user's projects
  - `POST /api/projects/{id}/synthesize` - Start synthesis
    - Validates project ownership
    - Updates project status to "processing"
    - Creates render job with user ID
    - Returns render job ID
  - `GET /api/projects/{id}/status` - Check synthesis status
    - Validates project ownership
    - Returns status (pending, processing, completed, failed)
    - Returns reel URL when complete
    - Simulated 5-second delay for demo
  - `POST /api/projects/{id}/share` - Share to social platforms
    - Validates platform (tiktok, instagram, youtube)
    - Generates share URL for platform
    - Returns share URL for user to open

- **Upload API**
  - `POST /api/upload` - Handle file uploads
    - Validates file type (audio/video)
    - Validates file size (50MB audio, 100MB video)
    - Stores file in local storage
    - Returns file URL and metadata
    - Error handling with proper status codes

### 5.2 Frontend-Backend Integration ✅ COMPLETED
- **Project Creation Flow**
  1. User enters project name
  2. User uploads audio file (validated client-side)
  3. User uploads video clips (validated client-side, max 10)
  4. User configures AI options (beat detection, transitions, prompt)
  5. Click "Start Synthesis"
  6. Frontend validates all inputs
  7. Call POST /api/projects to create project
  8. Get project ID from response
  9. Call POST /api/projects/{id}/synthesize to start
  10. Start polling GET /api/projects/{id}/status every 2 seconds
  11. Update UI status based on response
  12. When status is "completed", show reel URL
  13. Enable download and share buttons

- **Error Handling**
  - Client-side validation before API calls
  - Try-catch blocks for all async operations
  - User-friendly error messages
  - Console.error logging for debugging
  - Graceful failure handling
  - Status reset on cancellation

### 5.3 Testing & Validation ✅ IN PROGRESS
- **Manual Testing**
  - Test file upload with valid formats
  - Test file upload with invalid formats (error handling)
  - Test file upload with oversized files (error handling)
  - Test drag-and-drop functionality
  - Test video clip gallery (add, remove, display)
  - Test AI configuration toggles
  - Test synthesis flow (start, status updates, completion)
  - Test download functionality
  - Test social share buttons
  - Test cancellation during synthesis
  - Test project name validation

- **Known Issues**
  - Synthesis API is simulated (not actual AI processing)
  - Video thumbnails are placeholders
  - No actual video rendering (returns mock URL)
  - No real AI worker integration
  - Status polling uses time-based simulation

---

## Sprint 6: AI Worker Integration (PENDING)

### 6.1 Implement Real Audio Analysis
- **Audio Analysis Service**
  - Create `services/ai-worker/src/audio_analysis/` module
  - Integrate librosa for beat detection
  - Implement BPM detection algorithm
  - Implement onset detection
  - Implement musical structure analysis
  - Generate beat data JSON
  - Upload results to API
  - Update project status

### 6.2 Implement Real Video Analysis
- **Video Analysis Service**
  - Create `services/ai-worker/src/video_analysis/` module
  - Integrate OpenCV for scene detection
  - Integrate MediaPipe for face detection
  - Analyze motion levels
  - Analyze brightness and color
  - Generate clip metadata JSON
  - Upload results to API

### 6.3 Implement Shot Selection AI
- **Shot Selection Algorithm**
  - Create `services/ai-worker/src/shot_selection/` module
  - Implement prompt parsing and keyword matching
  - Implement clip scoring algorithm
  - Match clips to beat timestamps
  - Select optimal shots for each section
  - Generate shot sequence JSON
  - Upload results to API

### 6.4 Implement Transition Synchronization
- **Transition Engine**
  - Create `services/ai-worker/src/transitions/` module
  - Map beat timestamps to transitions
  - Select transition types based on energy
  - Generate transition timeline JSON
  - Upload results to API

### 6.5 Implement Real Video Rendering
- **Render Pipeline**
  - Integrate actual FFmpeg rendering
  - Download clips from storage
  - Process shots based on sequence
  - Apply smart cropping with face tracking
  - Apply transitions
  - Apply effects (slow-mo, zoom, etc.)
  - Add audio track
  - Sync to beats
  - Export final video
  - Upload to storage
  - Update project status to completed

### 6.6 Connect Frontend to Real AI Worker
- **API Updates**
  - Update synthesize endpoint to trigger real AI worker
  - Update status endpoint to return real worker status
  - Implement WebSocket or real-time status updates
  - Handle worker errors and retries
  - Implement cancellation with worker abort

---

## Sprint 7: Production Features (PENDING)

### 7.1 Queue System Integration
- **BullMQ Integration**
  - Configure Redis connection
  - Create job queues for each AI step
  - Implement job priorities
  - Implement job retry logic
  - Implement job timeout handling
  - Worker scaling configuration

### 7.2 Storage Integration (S3/R2)
- **Cloud Storage Setup**
  - Configure S3/R2 credentials
  - Implement multipart upload for large files
  - Generate presigned URLs
  - Configure bucket policies
  - Implement CDN integration
  - File cleanup and retention policies

### 7.3 Credit System Implementation
- **Credit Management**
  - Implement credit deduction on synthesis
  - Track credit usage per user
  - Display credit balance in UI
  - Credit purchase flow
  - Plan-based credit allocation

### 7.4 Email Notifications
- **Notification System**
  - Send email on synthesis completion
  - Send email on synthesis failure
  - Send email on credit low
  - Send email on subscription expiry
  - Integrate with Resend API

---

## Sprint 8: Testing & Deployment (PENDING)

### 8.1 Automated Testing
- **Unit Tests**
  - Test API endpoints
  - Test utility functions
  - Test validation logic
  - Test state management

- **Integration Tests**
  - Test complete synthesis flow
  - Test file upload flow
  - Test error scenarios
  - Test authentication flow

- **E2E Tests**
  - Test complete user journey
  - Test cross-browser compatibility
  - Test mobile responsiveness

### 8.2 Performance Optimization
- **Frontend Optimization**
  - Code splitting
  - Lazy loading
  - Image optimization
  - Bundle size analysis

- **Backend Optimization**
  - Database query optimization
  - Index optimization
  - Caching layer
  - API response optimization

### 8.3 Deployment Setup
- **Frontend Deployment**
  - Deploy to Vercel
  - Configure environment variables
  - Setup custom domain
  - Configure SSL

- **Workers Deployment**
  - Deploy AI worker to GPU-enabled server
  - Deploy render worker to GPU-enabled server
  - Configure auto-scaling
  - Health checks

- **Database Deployment**
  - Deploy to Supabase or Neon
  - Setup backups
  - Configure connection pooling
  - Migration management

---

## Sprint 9: SaaS Features (PENDING)

### 9.1 Build Subscription Management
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
