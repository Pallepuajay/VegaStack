import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// GET /api/users/muted
export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    const mutes = await prisma.mute.findMany({
      where: { muter_id: decoded.userId },
      include: {
        muted: {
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

    const mutedUsers = mutes.map(m => m.muted);

    return NextResponse.json(mutedUsers);
  } catch (error) {
    console.error("Fetch muted users error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST /api/users/muted
export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { muted_id } = await req.json();

    if (!muted_id) return NextResponse.json({ error: "User ID to mute is required" }, { status: 400 });
    
    if (decoded.userId === muted_id) return NextResponse.json({ error: "Cannot mute yourself" }, { status: 400 });

    const userToMute = await prisma.user.findUnique({ where: { id: muted_id } });
    if (!userToMute) return NextResponse.json({ error: "User to mute not found" }, { status: 404 });

    await prisma.mute.upsert({
      where: { muter_id_muted_id: { muter_id: decoded.userId, muted_id: muted_id } },
      create: { muter_id: decoded.userId, muted_id: muted_id },
      update: {}
    });

    return NextResponse.json({ message: "User muted successfully" });
  } catch (error) {
    console.error("Mute user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
