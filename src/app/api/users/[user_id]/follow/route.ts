import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ user_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const { user_id } = await params;

    if (user.id === user_id) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 });
    }

    // Check if right user to follow
    const targetUser = await prisma.user.findUnique({ where: { id: user_id } });
    if (!targetUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const follow = await prisma.follow.create({
      data: {
        follower_id: user.id,
        following_id: user_id
      }
    });

    // Create notification for the followed user
    await prisma.notification.create({
      data: {
        type: 'follow',
        recipient_id: user_id,
        actor_id: user.id,
      }
    });

    return NextResponse.json(follow, { status: 201 });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Already following user' }, { status: 400 });
    }
    console.error('Follow error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ user_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const { user_id } = await params;

    await prisma.follow.delete({
      where: {
        follower_id_following_id: {
          follower_id: user.id,
          following_id: user_id
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.code === 'P2025') {
       return NextResponse.json({ error: 'Not following this user' }, { status: 400 });
    }
    console.error('Unfollow error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
