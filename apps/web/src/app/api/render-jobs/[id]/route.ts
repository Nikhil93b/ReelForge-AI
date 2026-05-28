import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status, result } = body;

    // Update render job
    const updatedJob = await prisma.renderJob.update({
      where: { id },
      data: {
        status,
        result: result as any,
        completedAt: status === "completed" || status === "failed" ? new Date() : null,
      },
    });

    return NextResponse.json({
      message: "Render job updated successfully",
      job: updatedJob,
    });
  } catch (error) {
    console.error("Error updating render job:", error);
    return NextResponse.json(
      { error: "Failed to update render job" },
      { status: 500 }
    );
  }
}
