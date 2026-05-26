import { NextRequest, NextResponse } from "next/server";
import { auth } from "@reelforge/auth";
import { prisma } from "@reelforge/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uploadId = params.id;

    const upload = await prisma.upload.findUnique({
      where: {
        id: uploadId,
        userId: session.user.id,
      },
    });

    if (!upload) {
      return NextResponse.json(
        { error: "Upload not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: upload.id,
      filename: upload.filename,
      status: upload.status,
      size: upload.size,
      mimeType: upload.mimeType,
      createdAt: upload.createdAt,
    });
  } catch (error) {
    console.error("Upload status error:", error);
    return NextResponse.json(
      { error: "Failed to get upload status" },
      { status: 500 }
    );
  }
}
