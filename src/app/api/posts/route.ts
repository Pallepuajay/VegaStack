import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (user instanceof Response) return user;

    const body = await req.json();
    const { content, image_url } = body;

    if (!content || content.length > 280) {
      return NextResponse.json({ error: 'Content must be between 1 and 280 characters' }, { status: 400 });
    }

    const post = await prisma.post.create({
      data: {
        content,
        image_url,
        author_id: user.id
      },
      include: {
        author: {
          select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true }
        }
      }
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error('Create post error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const author_id = searchParams.get('author_id');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = { is_active: true };
    if (author_id) {
      where.author_id = author_id;
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip,
      take: limit,
      include: {
        author: {
          select: { id: true, username: true, first_name: true, last_name: true, avatar_url: true }
        }
      }
    });

    const total = await prisma.post.count({ where });

    return NextResponse.json({
      data: posts,
      meta: {
        current_page: page,
        total_pages: Math.ceil(total / limit),
        total_items: total
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
