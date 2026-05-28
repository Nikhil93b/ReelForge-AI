import { test, expect } from '@playwright/test';

test.describe('Project Creation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to dashboard
    await page.goto('http://localhost:3000/dashboard/projects/new');
  });

  test('should display project creation form', async ({ page }) => {
    // Check if form elements are present
    await expect(page.locator('input[name="projectName"]')).toBeVisible();
    await expect(page.locator('text=Upload Audio')).toBeVisible();
    await expect(page.locator('text=Upload Videos')).toBeVisible();
  });

  test('should require project name before submission', async ({ page }) => {
    // Try to submit without project name
    await page.click('button:has-text("Start Synthesis")');
    
    // Should show validation error
    await expect(page.locator('text=Project name is required')).toBeVisible();
  });

  test('should upload audio file', async ({ page }) => {
    // Create a mock audio file
    const audioFile = await page.locator('input[type="file"][accept*="audio"]');
    await audioFile.setInputFiles({
      name: 'test-audio.mp3',
      mimeType: 'audio/mpeg',
      buffer: Buffer.from('mock audio content'),
    });

    // Should show upload progress then success
    await expect(page.locator('text=Upload complete')).toBeVisible({ timeout: 5000 });
  });

  test('should upload video files', async ({ page }) => {
    // Create a mock video file
    const videoFile = await page.locator('input[type="file"][accept*="video"]');
    await videoFile.setInputFiles({
      name: 'test-video.mp4',
      mimeType: 'video/mp4',
      buffer: Buffer.from('mock video content'),
    });

    // Should show upload progress then success
    await expect(page.locator('text=Upload complete')).toBeVisible({ timeout: 5000 });
  });

  test('should create project and start synthesis', async ({ page }) => {
    // Fill in project name
    await page.fill('input[name="projectName"]', 'Test Project');

    // Upload audio
    const audioFile = await page.locator('input[type="file"][accept*="audio"]');
    await audioFile.setInputFiles({
      name: 'test-audio.mp3',
      mimeType: 'audio/mpeg',
      buffer: Buffer.from('mock audio content'),
    });

    // Wait for upload completion
    await page.waitForSelector('text=Upload complete', { timeout: 5000 });

    // Upload video
    const videoFile = await page.locator('input[type="file"][accept*="video"]');
    await videoFile.setInputFiles({
      name: 'test-video.mp4',
      mimeType: 'video/mp4',
      buffer: Buffer.from('mock video content'),
    });

    // Wait for upload completion
    await page.waitForSelector('text=Upload complete', { timeout: 5000 });

    // Start synthesis
    await page.click('button:has-text("Start Synthesis")');

    // Should show processing status
    await expect(page.locator('text=Processing')).toBeVisible({ timeout: 5000 });
  });

  test('should display AI configuration options', async ({ page }) => {
    // Check if AI configuration switches are present
    await expect(page.locator('text=Beat Detection Sync')).toBeVisible();
    await expect(page.locator('text=AI Suggested Transitions')).toBeVisible();
    await expect(page.locator('text=AI Prompt')).toBeVisible();
  });

  test('should toggle AI configuration options', async ({ page }) => {
    // Toggle beat detection sync
    await page.click('label:has-text("Beat Detection Sync") input[type="checkbox"]');
    
    // Toggle AI suggested transitions
    await page.click('label:has-text("AI Suggested Transitions") input[type="checkbox"]');
    
    // Fill AI prompt
    await page.fill('textarea[name="aiPrompt"]', 'Make it dynamic with zoom effects');
    
    // Verify prompt was filled
    await expect(page.locator('textarea[name="aiPrompt"]')).toHaveValue('Make it dynamic with zoom effects');
  });
});
