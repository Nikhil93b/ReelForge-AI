import { NextRequest, NextResponse } from "next/server";
import { auth } from "@reelforge/auth";
import { getJobStatus } from "@reelforge/queue";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const jobId = params.id;

    // For now, we'll check all queue types since we don't know which type the job is
    // In production, you'd store the job type with the upload/render job record
    const jobTypes = ["transcription", "beat-detection", "scene-detection", "render"] as const;
    
    let job = null;
    for (const type of jobTypes) {
      try {
        job = await getJobStatus(type as any, jobId);
        if (job) break;
      } catch (error) {
        // Job not found in this queue, try next
        continue;
      }
    }

    if (!job) {
      return NextResponse.json(
        { error: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: job.id,
      name: job.name,
      status: job?.failedReason ? "failed" : job?.progress ? "processing" : await job?.getState(),
      progress: job?.progress,
      data: job.data,
      failedReason: job?.failedReason,
      processedOn: job?.processedOn,
      finishedOn: job?.finishedOn,
    });
  } catch (error) {
    console.error("Job status error:", error);
    return NextResponse.json(
      { error: "Failed to get job status" },
      { status: 500 }
    );
  }
}
