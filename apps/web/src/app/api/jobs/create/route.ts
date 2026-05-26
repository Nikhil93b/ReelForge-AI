import { NextRequest, NextResponse } from "next/server";
import { auth } from "@reelforge/auth";
import { addJob, JobType } from "@reelforge/queue";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { jobType, data } = body;

    if (!jobType || !data) {
      return NextResponse.json(
        { error: "Missing required fields: jobType and data" },
        { status: 400 }
      );
    }

    // Validate job type
    if (!Object.values(JobType).includes(jobType)) {
      return NextResponse.json(
        { error: "Invalid job type" },
        { status: 400 }
      );
    }

    // Add userId to job data
    const jobData = {
      ...data,
      userId: session.user.id,
    };

    const job = await addJob(jobType, jobData);

    return NextResponse.json({
      jobId: job.id,
      jobType,
      status: "queued",
      message: "Job created successfully",
    });
  } catch (error) {
    console.error("Job creation error:", error);
    return NextResponse.json(
      { error: "Failed to create job" },
      { status: 500 }
    );
  }
}
