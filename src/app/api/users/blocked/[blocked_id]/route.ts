import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// DELETE /api/users/blocked/[blocked_id]
// Unblock a user
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ blocked_id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { blocked_id } = await params;

    if (!blocked_id) {
      return NextResponse.json({ error: "Blocked User ID is required" }, { status: 400 });
    }

    // Check if the block exists
    const block = await prisma.block.findUnique({
      where: {
        blocker_id_blocked_id: {
          blocker_id: decoded.userId,
          blocked_id: blocked_id
        }
      }
    });

    if (!block) {
      return NextResponse.json({ error: "Block relationship not found" }, { status: 404 });
    }

    // Remove the block
    await prisma.block.delete({
      where: {
        blocker_id_blocked_id: {
          blocker_id: decoded.userId,
          blocked_id: blocked_id
        }
      }
    });

    return NextResponse.json({ message: "User unblocked successfully" });
  } catch (error) {
    console.error("Unblock user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
