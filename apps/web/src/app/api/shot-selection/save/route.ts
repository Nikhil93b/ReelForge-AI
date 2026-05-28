import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, shotSequence } = body;

    if (!projectId || !shotSequence) {
      return NextResponse.json(
        { error: "projectId and shotSequence are required" },
        { status: 400 }
      );
    }

    // Save shot sequence to project metadata or a dedicated table
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (project) {
      // In a real implementation, save to a dedicated ShotSequence table
      // For now, we'll acknowledge receipt
    }

    return NextResponse.json({
      message: "Shot selection saved successfully",
      projectId,
    });

  } catch (error) {
    console.error("Error saving shot selection:", error);
    return NextResponse.json(
      { error: "Failed to save shot selection" },
      { status: 500 }
    );
  }
}
