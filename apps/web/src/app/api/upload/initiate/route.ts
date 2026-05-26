import { NextRequest, NextResponse } from "next/server";
import { auth } from "@reelforge/auth";
import { getStorageClient } from "@reelforge/storage";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { filename, contentType, fileSize } = body;

    if (!filename || !contentType || !fileSize) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate file size (max 2GB)
    const MAX_SIZE = 2 * 1024 * 1024 * 1024;
    if (fileSize > MAX_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 2GB limit" },
        { status: 400 }
      );
    }

    // Generate unique key for the file
    const uploadId = randomUUID();
    const key = `uploads/${session.user.id}/${uploadId}/${filename}`;

    // Get signed URL from storage
    const storage = getStorageClient();
    const uploadUrl = await storage.getUploadUrl(key, contentType, 3600);

    return NextResponse.json({
      uploadId,
      key,
      uploadUrl,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("Upload initiation error:", error);
    return NextResponse.json(
      { error: "Failed to initiate upload" },
      { status: 500 }
    );
  }
}
