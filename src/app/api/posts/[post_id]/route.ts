import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const { post_id } = await params;
    const post = await prisma.post.findUnique({
      where: { id: post_id },
      include: {
        author: {
          select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true }
        }
      }
    });

    if (!post || !post.is_active) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Get post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const body = await req.json();
    const { content, image_url } = body;
    const { post_id } = await params;

    if (content && content.length > 280) {
      return NextResponse.json({ error: 'Content must be 280 characters or less' }, { status: 400 });
    }

    const post = await prisma.post.findUnique({ where: { id: post_id } });

    if (!post || !post.is_active) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.author_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updatedPost = await prisma.post.update({
      where: { id: post_id },
      data: {
        content: content !== undefined ? content : undefined,
        image_url: image_url !== undefined ? image_url : undefined,
      }
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error('Update post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ post_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;
    const { post_id } = await params;

    const post = await prisma.post.findUnique({ where: { id: post_id } });

    if (!post || !post.is_active) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.author_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.post.delete({
      where: { id: post_id }
    });

    return NextResponse.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
