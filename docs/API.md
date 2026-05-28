# ReelForge AI API Documentation

## Overview

ReelForge AI provides a RESTful API for creating and managing AI-powered video synthesis projects. This API allows users to upload audio and video files, configure AI processing options, and generate synthesized video reels.

## Base URL

```
Development: http://localhost:3000/api
Production: https://api.reelforge.ai/api
```

## Authentication

All API endpoints require authentication using a JWT bearer token.

**Header:**
```
Authorization: Bearer <your-jwt-token>
```

## Response Format

All responses follow this structure:

**Success Response:**
```json
{
  "data": { ... },
  "message": "Success message"
}
```

**Error Response:**
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "stack": "Error stack trace (development only)"
}
```

## Rate Limiting

API endpoints are rate-limited to prevent abuse:

- **General API**: 100 requests per minute
- **Upload**: 10 uploads per minute
- **Synthesis**: 5 requests per minute
- **Auth**: 5 requests per minute

Rate limit headers are included in responses:
- `X-RateLimit-Limit`: Maximum requests per window
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: Unix timestamp when the rate limit resets

## Endpoints

### Authentication

#### Sign In
Authenticate a user and receive a JWT token.

**POST** `/auth/signin`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### Sign Up
Register a new user account.

**POST** `/auth/signup`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Projects

#### Create Project
Create a new project with audio and video files.

**POST** `/projects`

**Request Body:**
```json
{
  "name": "My Reel Project",
  "audioUrl": "https://storage.example.com/audio.mp3",
  "videoUrls": ["https://storage.example.com/video1.mp4", "https://storage.example.com/video2.mp4"]
}
```

**Response:**
```json
{
  "message": "Project created successfully",
  "id": "project-123",
  "name": "My Reel Project"
}
```

#### Get Projects
Retrieve all projects for the authenticated user.

**GET** `/projects`

**Response:**
```json
{
  "projects": [
    {
      "id": "project-123",
      "name": "My Reel Project",
      "status": "draft",
      "createdAt": "2024-05-28T00:00:00.000Z",
      "audioUrl": "https://storage.example.com/audio.mp3",
      "videoUrls": ["https://storage.example.com/video1.mp4"],
      "renderJobs": [
        {
          "id": "render-job-123",
          "status": "completed",
          "result": {
            "reelUrl": "https://storage.example.com/reel.mp4"
          },
          "createdAt": "2024-05-28T00:01:00.000Z"
        }
      ]
    }
  ]
}
```

#### Get Project by ID
Retrieve a specific project by ID.

**GET** `/projects/{id}`

**Response:**
```json
{
  "project": {
    "id": "project-123",
    "name": "My Reel Project",
    "status": "completed",
    "createdAt": "2024-05-28T00:00:00.000Z",
    "audioUrl": "https://storage.example.com/audio.mp3",
    "videoUrls": ["https://storage.example.com/video1.mp4"]
  }
}
```

#### Update Project
Update project details.

**PATCH** `/projects/{id}`

**Request Body:**
```json
{
  "name": "Updated Project Name"
}
```

**Response:**
```json
{
  "message": "Project updated successfully",
  "project": { ... }
}
```

#### Delete Project
Delete a project.

**DELETE** `/projects/{id}`

**Response:**
```json
{
  "message": "Project deleted successfully"
}
```

### Synthesis

#### Start Synthesis
Start the AI synthesis process for a project.

**POST** `/projects/{id}/synthesize`

**Request Body:**
```json
{
  "beatDetectionSync": true,
  "aiSuggestedTransitions": true,
  "aiPrompt": "Make it dynamic with zoom effects"
}
```

**Response:**
```json
{
  "message": "Synthesis started successfully",
  "renderJobId": "render-job-123",
  "status": "processing"
}
```

#### Get Project Status
Get the current status of a project's synthesis.

**GET** `/projects/{id}/status`

**Response:**
```json
{
  "status": "processing",
  "progress": {
    "audioAnalysis": "completed",
    "videoAnalysis": "in-progress",
    "shotSelection": "pending",
    "transitionSync": "pending"
  },
  "reelUrl": null
}
```

### File Upload

#### Upload File
Upload a file (audio or video) to storage.

**POST** `/upload`

**Request Body:** `multipart/form-data`
- `file`: The file to upload
- `type`: File type (`audio` or `video`)

**Response:**
```json
{
  "message": "File uploaded successfully",
  "url": "https://storage.example.com/uploads/file-123.mp4",
  "key": "uploads/file-123.mp4"
}
```

### Credits

#### Get User Credits
Get the authenticated user's credit balance.

**GET** `/user/credits`

**Response:**
```json
{
  "credits": 50,
  "used": 10,
  "remaining": 40
}
```

### Health Check

#### Health Check
Check the health status of the API and its dependencies.

**GET** `/health`

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-05-28T00:00:00.000Z",
  "uptime": 3600,
  "environment": "production",
  "checks": {
    "database": "healthy",
    "redis": "healthy",
    "configuration": "healthy"
  },
  "errors": []
}
```

## Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `VALIDATION_ERROR` | Invalid input data | 400 |
| `AUTH_ERROR` | Authentication failed | 401 |
| `AUTHORIZATION_ERROR` | Unauthorized access | 403 |
| `NOT_FOUND` | Resource not found | 404 |
| `RATE_LIMIT_ERROR` | Rate limit exceeded | 429 |
| `INTERNAL_ERROR` | Internal server error | 500 |

## Webhooks

ReelForge AI supports webhooks for notifying your application about synthesis completion.

**Configure webhook:** Set the `WEBHOOK_URL` environment variable.

**Webhook Payload:**
```json
{
  "event": "synthesis.completed",
  "projectId": "project-123",
  "renderJobId": "render-job-123",
  "status": "completed",
  "reelUrl": "https://storage.example.com/reel.mp4",
  "timestamp": "2024-05-28T00:00:00.000Z"
}
```

## SDKs

Official SDKs are available for:
- JavaScript/TypeScript
- Python
- Go

See the SDK documentation for installation and usage instructions.

## Support

For API support, contact:
- Email: support@reelforge.ai
- Documentation: https://docs.reelforge.ai
- Status Page: https://status.reelforge.ai
