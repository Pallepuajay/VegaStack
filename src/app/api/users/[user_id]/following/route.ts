import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

// GET /api/users/{user_id}/following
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

    const following = await prisma.follow.findMany({
      where: { follower_id: user_id },
      include: {
        following: {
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
      data: following.map(f => f.following),
      count: following.length
    });
  } catch (error) {
    console.error('Get following error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
