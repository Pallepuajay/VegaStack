import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

// GET /api/users/{user_id}/followers
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ user_id: string }> }
) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const { user_id } = await params;

    const targetUser = await prisma.user.findUnique({ where: { id: user_id } });
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const followers = await prisma.follow.findMany({
      where: { following_id: user_id },
      include: {
        follower: {
          select: {
            id: true,
            username: true,
            first_name: true,
            last_name: true,
            avatar_url: true,
            bio: true,
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    return NextResponse.json({
      data: followers.map(f => f.follower),
      count: followers.length
    });
  } catch (error) {
    console.error('Get followers error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
