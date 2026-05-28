import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST as createProject } from '@/app/api/projects/route';
import { POST as synthesizeProject } from '@/app/api/projects/[id]/synthesize/route';
import { GET as getProjectStatus } from '@/app/api/projects/[id]/status/route';
import { NextRequest } from 'next/server';

// Mock Prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    project: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    renderJob: {
      create: vi.fn(),
      update: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    creditLedger: {
      create: vi.fn(),
    },
  },
}));

// Mock JWT
vi.mock('jsonwebtoken', () => ({
  verify: vi.fn(),
}));

describe('Projects API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/projects', () => {
    it('should create a project successfully', async () => {
      const mockProject = {
        id: 'test-project-id',
        name: 'Test Project',
        userId: 'user-123',
      };

      const { prisma } = await import('@/lib/prisma');
      vi.mocked(prisma.project.create).mockResolvedValue(mockProject);

      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        headers: {
          authorization: 'Bearer valid-token',
        },
        body: JSON.stringify({
          name: 'Test Project',
          audioUrl: 'https://example.com/audio.mp3',
          videoUrls: ['https://example.com/video.mp4'],
        }),
      });

      const response = await createProject(request);
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(data.message).toBe('Project created successfully');
      expect(data.id).toBe('test-project-id');
    });

    it('should return 401 without authorization header', async () => {
      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Test Project',
        }),
      });

      const response = await createProject(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized');
    });

    it('should return 400 without project name', async () => {
      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'POST',
        headers: {
          authorization: 'Bearer valid-token',
        },
        body: JSON.stringify({}),
      });

      const response = await createProject(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Project name is required');
    });
  });

  describe('POST /api/projects/[id]/synthesize', () => {
    it('should start synthesis successfully', async () => {
      const mockProject = {
        id: 'test-project-id',
        name: 'Test Project',
        userId: 'user-123',
      };

      const mockRenderJob = {
        id: 'render-job-id',
        projectId: 'test-project-id',
        userId: 'user-123',
        status: 'pending',
      };

      const { prisma } = await import('@/lib/prisma');
      vi.mocked(prisma.project.findUnique).mockResolvedValue(mockProject);
      vi.mocked(prisma.project.update).mockResolvedValue(mockProject);
      vi.mocked(prisma.renderJob.create).mockResolvedValue(mockRenderJob);
      vi.mocked(prisma.renderJob.update).mockResolvedValue(mockRenderJob);

      const { verify } = await import('jsonwebtoken');
      vi.mocked(verify).mockReturnValue({ userId: 'user-123' });

      const request = new NextRequest('http://localhost:3000/api/projects/test-project-id/synthesize', {
        method: 'POST',
        headers: {
          authorization: 'Bearer valid-token',
        },
        body: JSON.stringify({
          beatDetectionSync: true,
          aiSuggestedTransitions: true,
          aiPrompt: 'Test prompt',
        }),
      });

      const response = await synthesizeProject(request, { params: { id: 'test-project-id' } });
      const data = await response.json();

      expect(response.status).toBe(202);
      expect(data.message).toBe('Synthesis started successfully');
      expect(data.status).toBe('processing');
    });

    it('should return 404 for non-existent project', async () => {
      const { prisma } = await import('@/lib/prisma');
      vi.mocked(prisma.project.findUnique).mockResolvedValue(null);

      const { verify } = await import('jsonwebtoken');
      vi.mocked(verify).mockReturnValue({ userId: 'user-123' });

      const request = new NextRequest('http://localhost:3000/api/projects/non-existent/synthesize', {
        method: 'POST',
        headers: {
          authorization: 'Bearer valid-token',
        },
        body: JSON.stringify({}),
      });

      const response = await synthesizeProject(request, { params: { id: 'non-existent' } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.error).toBe('Project not found');
    });
  });

  describe('GET /api/projects/[id]/status', () => {
    it('should return project status', async () => {
      const mockProject = {
        id: 'test-project-id',
        name: 'Test Project',
        userId: 'user-123',
        status: 'completed',
        renderJobs: [
          {
            id: 'render-job-id',
            status: 'completed',
            result: { reelUrl: 'https://example.com/reel.mp4' },
          },
        ],
      };

      const { prisma } = await import('@/lib/prisma');
      vi.mocked(prisma.project.findUnique).mockResolvedValue(mockProject);

      const { verify } = await import('jsonwebtoken');
      vi.mocked(verify).mockReturnValue({ userId: 'user-123' });

      const request = new NextRequest('http://localhost:3000/api/projects/test-project-id/status', {
        headers: {
          authorization: 'Bearer valid-token',
        },
      });

      const response = await getProjectStatus(request, { params: { id: 'test-project-id' } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.status).toBe('completed');
      expect(data.reelUrl).toBe('https://example.com/reel.mp4');
    });
  });
});
