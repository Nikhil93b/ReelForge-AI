# ReelForge AI - API Examples

This document provides practical examples for using the ReelForge AI API.

## JavaScript/TypeScript Examples

### Authentication

```typescript
// Sign In
const signIn = async (email: string, password: string) => {
  const response = await fetch('http://localhost:3000/api/auth/signin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  const token = data.token;
  
  // Store token for subsequent requests
  localStorage.setItem('token', token);
  
  return data;
};

// Sign Up
const signUp = async (email: string, password: string, name: string) => {
  const response = await fetch('http://localhost:3000/api/auth/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, name }),
  });
  
  return await response.json();
};
```

### Project Management

```typescript
const token = localStorage.getItem('token');

// Create Project
const createProject = async (name: string, audioUrl: string, videoUrls: string[]) => {
  const response = await fetch('http://localhost:3000/api/projects', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ name, audioUrl, videoUrls }),
  });
  
  return await response.json();
};

// Get All Projects
const getProjects = async () => {
  const response = await fetch('http://localhost:3000/api/projects', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  return await response.json();
};

// Get Project by ID
const getProject = async (projectId: string) => {
  const response = await fetch(`http://localhost:3000/api/projects/${projectId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  return await response.json();
};

// Delete Project
const deleteProject = async (projectId: string) => {
  const response = await fetch(`http://localhost:3000/api/projects/${projectId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  return await response.json();
};
```

### Synthesis

```typescript
// Start Synthesis
const startSynthesis = async (
  projectId: string,
  options: {
    beatDetectionSync?: boolean;
    aiSuggestedTransitions?: boolean;
    aiPrompt?: string;
  }
) => {
  const response = await fetch(
    `http://localhost:3000/api/projects/${projectId}/synthesize`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(options),
    }
  );
  
  return await response.json();
};

// Poll for Status
const pollStatus = async (projectId: string, interval = 5000) => {
  while (true) {
    const response = await fetch(
      `http://localhost:3000/api/projects/${projectId}/status`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );
    
    const data = await response.json();
    
    if (data.status === 'completed' || data.status === 'failed') {
      return data;
    }
    
    await new Promise(resolve => setTimeout(resolve, interval));
  }
};

// Example: Start synthesis and wait for completion
const createAndSynthesize = async () => {
  // Create project
  const project = await createProject(
    'My Reel',
    'https://storage.example.com/audio.mp3',
    ['https://storage.example.com/video1.mp4']
  );
  
  // Start synthesis
  const synthesis = await startSynthesis(project.id, {
    beatDetectionSync: true,
    aiSuggestedTransitions: true,
    aiPrompt: 'Dynamic with zoom effects',
  });
  
  // Poll for completion
  const result = await pollStatus(project.id);
  
  console.log('Synthesis completed:', result.reelUrl);
};
```

### File Upload

```typescript
const uploadFile = async (file: File, type: 'audio' | 'video') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);
  
  const response = await fetch('http://localhost:3000/api/upload', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });
  
  return await response.json();
};

// Example: Upload audio file
const uploadAudio = async (audioFile: File) => {
  const result = await uploadFile(audioFile, 'audio');
  console.log('Audio uploaded:', result.url);
  return result.url;
};

// Example: Upload video file
const uploadVideo = async (videoFile: File) => {
  const result = await uploadFile(videoFile, 'video');
  console.log('Video uploaded:', result.url);
  return result.url;
};
```

### Credits

```typescript
// Get User Credits
const getCredits = async () => {
  const response = await fetch('http://localhost:3000/api/user/credits', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  
  return await response.json();
};

// Example: Check credits before synthesis
const checkCreditsAndSynthesize = async (projectId: string) => {
  const credits = await getCredits();
  
  if (credits.remaining < 1) {
    throw new Error('Insufficient credits');
  }
  
  return await startSynthesis(projectId, {});
};
```

## Python Examples

```python
import requests
import json

BASE_URL = "http://localhost:3000/api"
TOKEN = None

def set_token(token):
    global TOKEN
    TOKEN = token

def get_headers():
    return {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }

# Authentication
def sign_in(email, password):
    response = requests.post(
        f"{BASE_URL}/auth/signin",
        json={"email": email, "password": password}
    )
    data = response.json()
    set_token(data["token"])
    return data

def sign_up(email, password, name):
    response = requests.post(
        f"{BASE_URL}/auth/signup",
        json={"email": email, "password": password, "name": name}
    )
    return response.json()

# Project Management
def create_project(name, audio_url, video_urls):
    response = requests.post(
        f"{BASE_URL}/projects",
        headers=get_headers(),
        json={"name": name, "audioUrl": audio_url, "videoUrls": video_urls}
    )
    return response.json()

def get_projects():
    response = requests.get(
        f"{BASE_URL}/projects",
        headers=get_headers()
    )
    return response.json()

def get_project(project_id):
    response = requests.get(
        f"{BASE_URL}/projects/{project_id}",
        headers=get_headers()
    )
    return response.json()

def delete_project(project_id):
    response = requests.delete(
        f"{BASE_URL}/projects/{project_id}",
        headers=get_headers()
    )
    return response.json()

# Synthesis
def start_synthesis(project_id, options=None):
    if options is None:
        options = {}
    
    response = requests.post(
        f"{BASE_URL}/projects/{project_id}/synthesize",
        headers=get_headers(),
        json=options
    )
    return response.json()

def poll_status(project_id, interval=5):
    import time
    
    while True:
        response = requests.get(
            f"{BASE_URL}/projects/{project_id}/status",
            headers=get_headers()
        )
        data = response.json()
        
        if data["status"] in ["completed", "failed"]:
            return data
        
        time.sleep(interval)

# File Upload
def upload_file(file_path, file_type):
    with open(file_path, 'rb') as f:
        files = {'file': f}
        data = {'type': file_type}
        
        response = requests.post(
            f"{BASE_URL}/upload",
            headers={"Authorization": f"Bearer {TOKEN}"},
            files=files,
            data=data
        )
    
    return response.json()

# Credits
def get_credits():
    response = requests.get(
        f"{BASE_URL}/user/credits",
        headers=get_headers()
    )
    return response.json()

# Example Usage
if __name__ == "__main__":
    # Sign in
    sign_in("user@example.com", "password123")
    
    # Upload files
    audio_result = upload_file("audio.mp3", "audio")
    video_result = upload_file("video.mp4", "video")
    
    # Create project
    project = create_project(
        "My Reel",
        audio_result["url"],
        [video_result["url"]]
    )
    
    # Start synthesis
    start_synthesis(project["id"], {
        "beatDetectionSync": True,
        "aiSuggestedTransitions": True,
        "aiPrompt": "Dynamic with zoom effects"
    })
    
    # Poll for completion
    result = poll_status(project["id"])
    print(f"Reel ready: {result['reelUrl']}")
```

## cURL Examples

### Authentication

```bash
# Sign In
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Sign Up
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'
```

### Project Management

```bash
# Create Project
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "My Reel",
    "audioUrl": "https://storage.example.com/audio.mp3",
    "videoUrls": ["https://storage.example.com/video1.mp4"]
  }'

# Get Projects
curl -X GET http://localhost:3000/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get Project by ID
curl -X GET http://localhost:3000/api/projects/project-123 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Delete Project
curl -X DELETE http://localhost:3000/api/projects/project-123 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Synthesis

```bash
# Start Synthesis
curl -X POST http://localhost:3000/api/projects/project-123/synthesize \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "beatDetectionSync": true,
    "aiSuggestedTransitions": true,
    "aiPrompt": "Dynamic with zoom effects"
  }'

# Get Project Status
curl -X GET http://localhost:3000/api/projects/project-123/status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### File Upload

```bash
# Upload File
curl -X POST http://localhost:3000/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@/path/to/audio.mp3" \
  -F "type=audio"
```

### Credits

```bash
# Get Credits
curl -X GET http://localhost:3000/api/user/credits \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## React Hook Example

```typescript
import { useState, useEffect } from 'react';

interface Project {
  id: string;
  name: string;
  status: string;
  audioUrl: string;
  videoUrls: string[];
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:3000/api/projects', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }

      const data = await response.json();
      setProjects(data.projects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return { projects, loading, error, refetch: fetchProjects };
}

// Usage in component
function ProjectList() {
  const { projects, loading, error, refetch } = useProjects();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Projects</h2>
      <ul>
        {projects.map(project => (
          <li key={project.id}>{project.name}</li>
        ))}
      </ul>
      <button onClick={refetch}>Refresh</button>
    </div>
  );
}
```

## Error Handling

```typescript
// Wrapped fetch with error handling
async function apiFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('token');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
}

// Usage with error handling
try {
  const project = await apiFetch<{ id: string; name: string }>(
    'http://localhost:3000/api/projects/project-123'
  );
  console.log(project);
} catch (error) {
  console.error('Failed to fetch project:', error);
  // Handle error (show toast, redirect, etc.)
}
```

## Rate Limiting

```typescript
// Handle rate limit errors
async function apiCallWithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      if (error.code === 'RATE_LIMIT_ERROR' && i < maxRetries - 1) {
        // Wait before retry (exponential backoff)
        await new Promise(resolve => 
          setTimeout(resolve, 1000 * Math.pow(2, i))
        );
      } else {
        throw error;
      }
    }
  }
  throw new Error('Max retries exceeded');
}

// Usage
const project = await apiCallWithRetry(() =>
  apiFetch('http://localhost:3000/api/projects')
);
```

## Webhook Handling

```typescript
// Verify webhook signature (if using signed webhooks)
function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return signature === expectedSignature;
}

// Handle webhook in Next.js API route
export async function POST(request: Request) {
  const body = await request.json();
  
  if (body.event === 'synthesis.completed') {
    // Handle synthesis completion
    const { projectId, reelUrl } = body;
    
    // Update your application state
    // Send notification to user
    // etc.
  }
  
  return Response.json({ received: true });
}
```

## SDK Usage (Coming Soon)

Official SDKs will provide a simpler interface:

```typescript
import { ReelForgeClient } from '@reelforge/sdk';

const client = new ReelForgeClient({
  apiKey: 'your-api-key',
});

const project = await client.projects.create({
  name: 'My Reel',
  audioUrl: 'https://...',
  videoUrls: ['https://...'],
});

const result = await client.synthesis.start(project.id, {
  beatDetectionSync: true,
  aiPrompt: 'Dynamic',
});

const reel = await result.waitForCompletion();
console.log(reel.url);
```
