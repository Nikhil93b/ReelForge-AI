import { NextRequest, NextResponse } from "next/server";
import { auth } from "@reelforge/auth";
import { cancelJob } from "@reelforge/queue";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const { jobType } = await req.json();

    if (!jobType) {
      return NextResponse.json(
        { error: "Missing required field: jobType" },
        { status: 400 }
      );
    }

    await cancelJob(jobType, id);

    return NextResponse.json({
      message: "Job cancelled successfully",
    });
  } catch (error) {
    console.error("Job cancellation error:", error);
    return NextResponse.json(
      { error: "Failed to cancel job" },
      { status: 500 }
    );
  }
}
