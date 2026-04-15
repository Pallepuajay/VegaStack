import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    // Optional: pagination or search query
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20');

    // Get IDs of users the current user already follows
    const existingFollows = await prisma.follow.findMany({
      where: { follower_id: user.id },
      select: { following_id: true }
    });
    const followingIds = existingFollows.map(f => f.following_id);

    // Get IDs of users the current user has blocked (or who blocked them)
    const blocks = await prisma.block.findMany({
      where: {
        OR: [
          { blocker_id: user.id },
          { blocked_id: user.id }
        ]
      },
      select: { blocker_id: true, blocked_id: true }
    });
    const blockedIds = [...new Set(blocks.flatMap(b => [b.blocker_id, b.blocked_id]))];

    // Exclude self, already followed, and blocked users
    const excludeIds = [...new Set([user.id, ...followingIds, ...blockedIds])];

    const users = await prisma.user.findMany({
      where: {
        id: { notIn: excludeIds },
        is_active: true,
      },
      take: limit,
      select: {
        id: true,
        username: true,
        first_name: true,
        last_name: true,
        avatar_url: true,
        bio: true,
        _count: {
          select: { followers: true }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return NextResponse.json({ data: users });
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
