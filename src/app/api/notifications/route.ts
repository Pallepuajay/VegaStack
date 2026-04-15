import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

// GET /api/notifications - fetch notifications for logged-in user
export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const notifications = await prisma.notification.findMany({
      where: { recipient_id: user.id },
      include: {
        actor: {
          select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true }
        },
        post: {
          select: { id: true, content: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: 50,
    });

    return NextResponse.json({ data: notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/notifications - mark all as read
export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    await prisma.notification.updateMany({
      where: { recipient_id: user.id, is_read: false },
      data: { is_read: true }
    });

    return NextResponse.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark notifications read error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
