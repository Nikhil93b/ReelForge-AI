# ReelForge AI Worker

Python-based AI worker for processing video uploads through BullMQ queues.

## Features

- **Transcription**: Speech-to-text using faster-whisper
- **Beat Detection**: Audio beat detection using librosa
- **Scene Detection**: Video scene detection using pyscenedetect
- **Rendering**: Video rendering with subtitles using moviepy

## Installation

```bash
cd services/ai-worker
pip install -r requirements.txt
```

Or using uv/pip with pyproject.toml:
```bash
pip install -e .
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required environment variables:
- `REDIS_HOST`, `REDIS_PORT` - Redis connection
- `DATABASE_URL` - PostgreSQL connection string
- `S3_BUCKET_NAME`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` - Storage configuration
- `NEXTAUTH_URL` - API URL for saving results

## Running

Start the worker:
```bash
python main.py
```

## Worker Architecture

The worker processes jobs from 4 BullMQ queues:
1. `transcription` - Transcribes audio from video
2. `beat-detection` - Detects beats in audio
3. `scene-detection` - Detects scene changes
4. `render` - Renders final video with effects

## Development

Install dev dependencies:
```bash
pip install -r requirements.txt
pip install pytest black ruff mypy
```

Run tests:
```bash
pytest
```

Format code:
```bash
black src/
ruff check src/
mypy src/
```

## Docker

Build Docker image:
```bash
docker build -t reelforge-ai-worker .
```

Run with Docker:
```bash
docker run -d --env-file .env reelforge-ai-worker
```
