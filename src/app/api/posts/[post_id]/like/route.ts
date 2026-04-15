import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;
    const { post_id } = await params;

    const post = await prisma.post.findUnique({ where: { id: post_id } });
    if (!post || !post.is_active) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        post_id_user_id: { post_id: post_id, user_id: user.id }
      }
    });

    if (existingLike) {
      return NextResponse.json({ message: 'Already liked' }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.like.create({
        data: { post_id: post_id, user_id: user.id }
      }),
      prisma.post.update({
        where: { id: post_id },
        data: { like_count: { increment: 1 } }
      })
    ]);

    // Create notification for post author (don't notify self)
    if (post.author_id !== user.id) {
      await prisma.notification.create({
        data: {
          type: 'like',
          recipient_id: post.author_id,
          actor_id: user.id,
          post_id: post_id,
        }
      });
    }

    return NextResponse.json({ message: 'Post liked successfully' });
  } catch (error) {
    console.error('Like error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;
    const { post_id } = await params;

    const existingLike = await prisma.like.findUnique({
      where: {
        post_id_user_id: { post_id: post_id, user_id: user.id }
      }
    });

    if (!existingLike) {
      return NextResponse.json({ message: 'Not liked' }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.like.delete({
        where: {
          post_id_user_id: { post_id: post_id, user_id: user.id }
        }
      }),
      prisma.post.update({
        where: { id: post_id },
        data: { like_count: { decrement: 1 } }
      })
    ]);

    return NextResponse.json({ message: 'Post unliked successfully' });
  } catch (error) {
    console.error('Unlike error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
