# ReelForge Render Worker

Python-based render worker for ReelForge AI. Handles video processing, smart cropping, beat synchronization, subtitle rendering, and export generation.

## Features

- **Video Processing**: FFmpeg-based video operations (cut, merge, resize, normalize)
- **Smart Cropping**: Face detection and tracking for intelligent 9:16 conversion
- **Beat Sync Engine**: Align video cuts with music beats
- **Subtitle Rendering**: Burn-in subtitles with advanced styling
- **Export Generation**: Multi-format export with quality options

## Installation

```bash
pip install -r requirements.txt
```

## Configuration

Copy `.env.example` to `.env` and configure environment variables:

```bash
cp .env.example .env
```

## Running

```bash
python main.py
```

## Architecture

- `src/config.py` - Configuration management
- `src/video_processing.py` - FFmpeg video operations
- `src/smart_crop.py` - Face detection and smart cropping
- `src/beat_sync.py` - Beat synchronization engine
- `src/subtitle_render.py` - Subtitle rendering
- `src/export.py` - Export generation and storage upload
- `src/workers/` - BullMQ worker implementations
