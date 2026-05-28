import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST as uploadFile } from '@/app/api/upload/route';
import { NextRequest } from 'next/server';

// Mock JWT
vi.mock('jsonwebtoken', () => ({
  verify: vi.fn(),
}));

describe('Upload API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/upload', () => {
    it('should return 401 without authorization header', async () => {
      const formData = new FormData();
      formData.append('file', new Blob(['test'], { type: 'audio/mpeg' }));
      formData.append('type', 'audio');

      const request = new NextRequest('http://localhost:3000/api/upload', {
        method: 'POST',
        body: formData,
      });

      const response = await uploadFile(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error).toBe('Unauthorized');
    });

    it('should return 400 without file', async () => {
      const formData = new FormData();
      formData.append('type', 'audio');

      const request = new NextRequest('http://localhost:3000/api/upload', {
        method: 'POST',
        headers: {
          authorization: 'Bearer valid-token',
        },
        body: formData,
      });

      const response = await uploadFile(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('No file provided');
    });

    it('should return 400 with invalid file type', async () => {
      const formData = new FormData();
      formData.append('file', new Blob(['test'], { type: 'audio/mpeg' }));
      formData.append('type', 'invalid');

      const request = new NextRequest('http://localhost:3000/api/upload', {
        method: 'POST',
        headers: {
          authorization: 'Bearer valid-token',
        },
        body: formData,
      });

      const response = await uploadFile(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid file type');
    });
  });
});
