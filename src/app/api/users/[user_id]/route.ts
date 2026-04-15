import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ user_id: string }> }) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const { user_id } = await params;

    const profile = await prisma.user.findUnique({
      where: { id: user_id },
      select: {
        id: true,
        email: true,
        username: true,
        first_name: true,
        last_name: true,
        bio: true,
        avatar_url: true,
        website: true,
        location: true,
        _count: {
          select: { posts: true, followers: true, following: true }
        }
      }
    });

    if (!profile) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
