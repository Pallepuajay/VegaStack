import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// DELETE /api/users/muted/[muted_id]
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ muted_id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { muted_id } = await params;

    if (!muted_id) return NextResponse.json({ error: "Muted User ID is required" }, { status: 400 });

    const mute = await prisma.mute.findUnique({
      where: { muter_id_muted_id: { muter_id: decoded.userId, muted_id: muted_id } }
    });

    if (!mute) return NextResponse.json({ error: "Mute relationship not found" }, { status: 404 });

    await prisma.mute.delete({
      where: { muter_id_muted_id: { muter_id: decoded.userId, muted_id: muted_id } }
    });

    return NextResponse.json({ message: "User unmuted successfully" });
  } catch (error) {
    console.error("Unmute user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
