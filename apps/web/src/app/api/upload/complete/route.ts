import { NextRequest, NextResponse } from "next/server";
import { auth } from "@reelforge/auth";
import { getStorageClient } from "@reelforge/storage";
import { prisma } from "@reelforge/db";
import { addJob, JobType } from "@reelforge/queue";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { uploadId, key, filename, size, mimeType, projectId } = body;

    if (!uploadId || !key || !filename || !size || !mimeType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify file exists in storage
    const storage = getStorageClient();
    const exists = await storage.fileExists(key);

    if (!exists) {
      return NextResponse.json(
        { error: "File not found in storage" },
        { status: 404 }
      );
    }

    // Create upload record in database
    const upload = await prisma.upload.create({
      data: {
        userId: session.user.id,
        projectId: projectId || null,
        filename,
        url: key,
        size,
        mimeType,
        status: "processing",
      },
    });

    // Add job to transcription queue
    await addJob(JobType.TRANSCRIPTION, {
      uploadId: upload.id,
      userId: session.user.id,
      filename,
      storageKey: key,
    });

    return NextResponse.json({
      uploadId: upload.id,
      status: upload.status,
      message: "Upload completed and processing started",
    });
  } catch (error) {
    console.error("Upload completion error:", error);
    return NextResponse.json(
      { error: "Failed to complete upload" },
      { status: 500 }
    );
  }
}
