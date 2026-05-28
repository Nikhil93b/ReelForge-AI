import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verify } from "jsonwebtoken";
import { withLogging } from "@/lib/middleware";
import { withRateLimit, rateLimiters, keyGenerators } from "@/lib/rateLimiter";
import { handleApiError } from "@/lib/errorTracking";

export const POST = withLogging(async (request: NextRequest) => {
  try {
    // Apply rate limiting
    await withRateLimit(rateLimiters.api, keyGenerators.byUser)(request);
    
    const body = await request.json();
    const { name, audioUrl, videoUrls } = body;

    // Validate input
    if (!name) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      );
    }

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

    // Create project
    const project = await prisma.project.create({
      data: {
        name,
        audioUrl: audioUrl || null,
        videoUrls: videoUrls || [],
        userId: decoded.userId,
        status: "draft",
      },
    });

    return NextResponse.json(
      { message: "Project created successfully", id: project.id, name: project.name },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return handleApiError(error);
    }
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
});

export const GET = withLogging(async (request: NextRequest) => {
  try {
    // Apply rate limiting
    await withRateLimit(rateLimiters.api, keyGenerators.byUser)(request);
    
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

    // Get projects for user with optimized query
    const projects = await prisma.project.findMany({
      where: {
        userId: decoded.userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        audioUrl: true,
        videoUrls: true,
        renderJobs: {
          select: {
            id: true,
            status: true,
            result: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    if (error instanceof Error) {
      return handleApiError(error);
    }
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
});
