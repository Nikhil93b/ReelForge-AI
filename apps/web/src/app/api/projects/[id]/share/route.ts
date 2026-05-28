import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verify } from "jsonwebtoken";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { platform, reelUrl } = body;

    // Validate input
    if (!platform || !reelUrl) {
      return NextResponse.json(
        { error: "Platform and reel URL are required" },
        { status: 400 }
      );
    }

    if (!['tiktok', 'instagram', 'youtube'].includes(platform)) {
      return NextResponse.json(
        { error: "Invalid platform" },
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

    // Check if project exists and belongs to user
    const project = await prisma.project.findUnique({
      where: { id },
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

    // In a real implementation, this would integrate with social platform APIs
    // For now, we'll return a mock share URL
    // TODO: Integrate with TikTok, Instagram, and YouTube APIs
    
    const shareUrls = {
      tiktok: `https://www.tiktok.com/upload?video=${encodeURIComponent(reelUrl)}`,
      instagram: `https://www.instagram.com/reels/create/?video_url=${encodeURIComponent(reelUrl)}`,
      youtube: `https://www.youtube.com/upload?video=${encodeURIComponent(reelUrl)}`,
    };

    return NextResponse.json({
      message: "Share link generated",
      shareUrl: shareUrls[platform as keyof typeof shareUrls],
      platform,
    });
  } catch (error) {
    console.error("Error sharing to social:", error);
    return NextResponse.json(
      { error: "Failed to share to social platform" },
      { status: 500 }
    );
  }
}
