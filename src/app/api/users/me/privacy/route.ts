import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// PUT /api/users/me/privacy
export async function PUT(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const { is_private } = await req.json();

    if (typeof is_private !== 'boolean') {
      return NextResponse.json({ error: "is_private must be a boolean" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: decoded.userId },
      data: { is_private }
    });

    return NextResponse.json({ message: "Privacy settings updated successfully", is_private: user.is_private });
  } catch (error) {
    console.error("Update privacy error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
