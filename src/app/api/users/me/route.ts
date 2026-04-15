import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const profile = await prisma.user.findUnique({
      where: { id: user.id },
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
        is_private: true,
        _count: {
          select: { posts: true, followers: true, following: true }
        }
      }
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const body = await req.json();
    const { bio, avatar_url, website, location, first_name, last_name } = body;

    if (bio && bio.length > 160) {
      return NextResponse.json({ error: 'Bio must be 160 characters or less' }, { status: 400 });
    }

    const updatedProfile = await prisma.user.update({
      where: { id: user.id },
      data: {
        bio: bio !== undefined ? bio : undefined,
        avatar_url: avatar_url !== undefined ? avatar_url : undefined,
        website: website !== undefined ? website : undefined,
        location: location !== undefined ? location : undefined,
        first_name: first_name !== undefined ? first_name : undefined,
        last_name: last_name !== undefined ? last_name : undefined,
      },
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
        is_private: true,
      }
    });

    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
