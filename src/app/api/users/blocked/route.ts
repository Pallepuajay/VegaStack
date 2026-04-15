import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// GET /api/users/blocked
// Get a list of users blocked by the current user
export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    const blocks = await prisma.block.findMany({
      where: { blocker_id: decoded.userId },
      include: {
        blocked: {
          select: {
            id: true,
            username: true,
            first_name: true,
            last_name: true,
            avatar_url: true,
          }
        }
      }
    });

    const blockedUsers = blocks.map(b => b.blocked);

    return NextResponse.json(blockedUsers);
  } catch (error) {
    console.error("Fetch blocked users error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/users/blocked
// Block a user
export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { blocked_id } = await req.json();

    if (!blocked_id) {
      return NextResponse.json({ error: "User ID to block is required" }, { status: 400 });
    }
    
    if (decoded.userId === blocked_id) {
      return NextResponse.json({ error: "Cannot block yourself" }, { status: 400 });
    }

    // Check if user exists
    const userToBlock = await prisma.user.findUnique({ where: { id: blocked_id } });
    if (!userToBlock) {
      return NextResponse.json({ error: "User to block not found" }, { status: 404 });
    }

    // Remove any following relationship
    await prisma.follow.deleteMany({
      where: {
        OR: [
          { follower_id: decoded.userId, following_id: blocked_id },
          { follower_id: blocked_id, following_id: decoded.userId }
        ]
      }
    });

    // Create block
    await prisma.block.upsert({
      where: {
        blocker_id_blocked_id: {
          blocker_id: decoded.userId,
          blocked_id: blocked_id
        }
      },
      create: {
        blocker_id: decoded.userId,
        blocked_id: blocked_id
      },
      update: {}
    });

    return NextResponse.json({ message: "User blocked successfully" });
  } catch (error) {
    console.error("Block user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
