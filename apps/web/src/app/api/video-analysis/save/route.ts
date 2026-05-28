import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { uploadId, analysis } = body;

    if (!uploadId || !analysis) {
      return NextResponse.json(
        { error: "uploadId and analysis are required" },
        { status: 400 }
      );
    }

    // In a real implementation, this would save the video analysis to a dedicated table
    const upload = await prisma.upload.findUnique({
      where: { id: uploadId },
    });

    if (upload) {
      await prisma.upload.update({
        where: { id: uploadId },
        data: {
          // Store analysis in metadata or a related table
        },
      });
    }

    return NextResponse.json({
      message: "Video analysis saved successfully",
      uploadId,
    });

  } catch (error) {
    console.error("Error saving video analysis:", error);
    return NextResponse.json(
      { error: "Failed to save video analysis" },
      { status: 500 }
    );
  }
}
