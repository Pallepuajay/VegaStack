import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const { post_id } = await params;
    
    const comments = await prisma.comment.findMany({
      where: { post_id },
      include: {
        user: { select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true } }
      },
      orderBy: { created_at: 'asc' }
    });

    return NextResponse.json({ data: comments });
  } catch (error) {
    console.error('Get comments error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const { post_id } = await params;
    const { content } = await req.json();

    if (!content) return NextResponse.json({ error: 'Content is required' }, { status: 400 });

    const post = await prisma.post.findUnique({ where: { id: post_id } });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const comment = await prisma.$transaction(async (tx) => {
      const newComment = await tx.comment.create({
        data: {
          content,
          post_id,
          user_id: user.id
        },
        include: {
          user: { select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true } }
        }
      });

      await tx.post.update({
        where: { id: post_id },
        data: { comment_count: { increment: 1 } }
      });

      // Create notification for post author (don't notify self)
      if (post.author_id !== user.id) {
        await tx.notification.create({
          data: {
            type: 'comment',
            recipient_id: post.author_id,
            actor_id: user.id,
            post_id: post_id,
          }
        });
      }

      return newComment;
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('Create comment error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
