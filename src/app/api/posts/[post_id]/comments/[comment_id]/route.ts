import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ post_id: string; comment_id: string }> }
) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const { post_id, comment_id } = await params;

    const comment = await prisma.comment.findUnique({
      where: { id: comment_id }
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    if (comment.post_id !== post_id) {
      return NextResponse.json({ error: 'Comment does not belong to this post' }, { status: 400 });
    }

    if (comment.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden: You can only delete your own comments' }, { status: 403 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.comment.delete({ where: { id: comment_id } });
      await tx.post.update({
        where: { id: post_id },
        data: { comment_count: { decrement: 1 } }
      });
    });

    return NextResponse.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
