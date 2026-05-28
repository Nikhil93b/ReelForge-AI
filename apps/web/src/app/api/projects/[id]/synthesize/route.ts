import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verify } from "jsonwebtoken";
import { logger } from "@/lib/logger";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { beatDetectionSync, aiSuggestedTransitions, aiPrompt } = body;

    // Get token from Authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const jwtSecret = process.env.NEXTAUTH_SECRET || "development-secret-key-change-in-production";

    // Verify token and get user ID
    let decoded: any;
    try {
      decoded = verify(token, jwtSecret);
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    // Check if project exists and belongs to user
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    if (project.userId !== decoded.userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 403 }
      );
    }

    // Update project status to processing
    await prisma.project.update({
      where: { id },
      data: { status: "processing" },
    });

    // Create a render job with AI configuration
    const renderJob = await prisma.renderJob.create({
      data: {
        projectId: id,
        userId: decoded.userId,
        status: "pending",
        config: {
          beatDetectionSync: beatDetectionSync ?? true,
          aiSuggestedTransitions: aiSuggestedTransitions ?? true,
          aiPrompt: aiPrompt ?? "",
        },
      },
    });

    // Trigger AI synthesis pipeline
    await prisma.renderJob.update({
      where: { id: renderJob.id },
      data: { status: "processing", startedAt: new Date() },
    });

    // Call AI worker orchestrator to start synthesis
    try {
      const aiWorkerUrl = process.env.AI_WORKER_URL || "http://localhost:8000";
      
      // Get project details for the orchestrator
      const projectWithUploads = await prisma.project.findUnique({
        where: { id },
        include: {
          uploads: {
            orderBy: { createdAt: 'asc' }
          }
        }
      });

      if (!projectWithUploads || projectWithUploads.uploads.length === 0) {
        throw new Error("No audio or video files found for project");
      }

      const audioUpload = projectWithUploads.uploads.find(u => u.type === 'audio');
      const videoUploads = projectWithUploads.uploads.filter(u => u.type === 'video');

      if (!audioUpload || videoUploads.length === 0) {
        throw new Error("Both audio and video files are required for synthesis");
      }

      // Call the AI worker orchestrator
      const orchestratorResponse = await fetch(`${aiWorkerUrl}/api/orchestrate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          project_id: id,
          render_job_id: renderJob.id,
          audio_url: audioUpload.storageKey || audioUpload.url,
          video_urls: videoUploads.map(v => v.storageKey || v.url),
          ai_config: {
            beatDetectionSync: beatDetectionSync ?? true,
            aiSuggestedTransitions: aiSuggestedTransitions ?? true,
            prompt: aiPrompt ?? "",
          }
        }),
      });

      if (!orchestratorResponse.ok) {
        throw new Error(`AI worker orchestrator returned ${orchestratorResponse.status}`);
      }

      logger.info(`AI synthesis started for project ${id} via orchestrator`);
    } catch (error) {
      // If orchestrator call fails, update job status to failed
      logger.error(`Failed to call AI worker orchestrator: ${error}`);
      
      await prisma.renderJob.update({
        where: { id: renderJob.id },
        data: { status: "failed", error: (error as Error).message },
      });

      await prisma.project.update({
        where: { id },
        data: { status: "failed" },
      });

      return NextResponse.json(
        { 
          error: "Failed to start AI synthesis. Please ensure the AI worker is running.",
          details: (error as Error).message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        message: "Synthesis started successfully", 
        renderJobId: renderJob.id,
        status: "processing"
      },
      { status: 202 }
    );
  } catch (error) {
    console.error("Error starting synthesis:", error);
    return NextResponse.json(
      { error: "Failed to start synthesis" },
      { status: 500 }
    );
  }
}
