import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const following = await prisma.follow.findMany({
      where: { follower_id: user.id },
      select: { following_id: true }
    });

    const followingIds = following.map(f => f.following_id);

    // Get posts from self and followed users
    const posts = await prisma.post.findMany({
      where: {
        is_active: true,
        author_id: { in: [...followingIds, user.id] }
      },
      orderBy: { created_at: 'desc' },
      include: {
        author: {
          select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true }
        }
      }
    });

    return NextResponse.json({ data: posts });
  } catch (error) {
    console.error('Feed error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
