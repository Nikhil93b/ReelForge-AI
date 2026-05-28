import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sign } from "jsonwebtoken";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = body.action;

    if (action === "create_project") {
      // Create or get test user
      let user = await prisma.user.findUnique({
        where: { email: "test@example.com" },
      });

      if (!user) {
        user = await prisma.user.create({
          data: {
            email: "test@example.com",
            name: "Test User",
            password: "password123",
          },
        });
      }

      const project = await prisma.project.create({
        data: {
          name: body.name || "Test Project",
          userId: user.id,
          status: "draft",
          audioUrl: "https://example.com/audio.mp3",
          videoUrls: ["https://example.com/video1.mp4", "https://example.com/video2.mp4"],
        },
      });

      // Create uploads for the project
      await prisma.upload.createMany({
        data: [
          {
            projectId: project.id,
            userId: user.id,
            filename: "audio.mp3",
            url: "https://example.com/audio.mp3",
            size: 1024000,
            mimeType: "audio/mpeg",
            type: "audio",
            status: "uploaded",
          },
          {
            projectId: project.id,
            userId: user.id,
            filename: "video1.mp4",
            url: "https://example.com/video1.mp4",
            size: 5120000,
            mimeType: "video/mp4",
            type: "video",
            status: "uploaded",
          },
          {
            projectId: project.id,
            userId: user.id,
            filename: "video2.mp4",
            url: "https://example.com/video2.mp4",
            size: 5120000,
            mimeType: "video/mp4",
            type: "video",
            status: "uploaded",
          },
        ],
      });

      // Generate JWT token
      const jwtSecret = process.env.NEXTAUTH_SECRET || "development-secret-key-change-in-production";
      const token = sign(
        { userId: user.id, email: user.email },
        jwtSecret,
        { expiresIn: "1h" }
      );

      return NextResponse.json({
        message: "Test project created with files",
        token,
        project: {
          id: project.id,
          name: project.name,
        },
      });
    }

    // Default: ensure user exists and return token
    let user = await prisma.user.findUnique({
      where: { email: "test@example.com" },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "test@example.com",
          name: "Test User",
          password: "password123",
        },
      });
    }

    const jwtSecret = process.env.NEXTAUTH_SECRET || "development-secret-key-change-in-production";
    const token = sign(
      { userId: user.id, email: user.email },
      jwtSecret,
      { expiresIn: "1h" }
    );

    return NextResponse.json({
      message: "Test token generated",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to process request", details: (error as Error).message },
      { status: 500 }
    );
  }
}
