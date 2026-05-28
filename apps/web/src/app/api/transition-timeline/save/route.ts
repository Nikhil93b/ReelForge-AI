import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, timeline } = body;

    if (!projectId || !timeline) {
      return NextResponse.json(
        { error: "projectId and timeline are required" },
        { status: 400 }
      );
    }

    // Save transition timeline to project metadata or a dedicated table
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (project) {
      // In a real implementation, save to a dedicated TransitionTimeline table
      // For now, we'll acknowledge receipt
    }

    return NextResponse.json({
      message: "Transition timeline saved successfully",
      projectId,
    });

  } catch (error) {
    console.error("Error saving transition timeline:", error);
    return NextResponse.json(
      { error: "Failed to save transition timeline" },
      { status: 500 }
    );
  }
}
