import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verify } from "jsonwebtoken";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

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
      include: {
        renderJobs: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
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

    const latestRenderJob = project.renderJobs[0];
    
    let status = project.status;
    let reelUrl = null;

    // Get actual status from render job
    if (latestRenderJob) {
      status = latestRenderJob.status;
      
      // If job is completed, get the reel URL from result
      if (latestRenderJob.status === "completed" && latestRenderJob.result) {
        reelUrl = (latestRenderJob.result as any)?.reelUrl || null;
      }
    }

    return NextResponse.json({
      status,
      reelUrl,
      projectId: id,
    });
  } catch (error) {
    console.error("Error checking status:", error);
    return NextResponse.json(
      { error: "Failed to check status" },
      { status: 500 }
    );
  }
}
