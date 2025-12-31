import kv from '@/lib/kv';
import { NextResponse } from 'next/server';

type Paste = {
  content: string;
  remainingViews: number | null;
  expiresAt: number | null;
};

export async function POST(req: Request) {
  let body: any;

  // Parse JSON safely
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const { content, ttl_seconds, max_views } = body;

  // Validate content
  if (!content || typeof content !== 'string' || content.trim() === '') {
    return NextResponse.json(
      { error: 'content must be a non-empty string' },
      { status: 400 }
    );
  }

  // Validate ttl_seconds
  if (
    ttl_seconds !== undefined &&
    (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)
  ) {
    return NextResponse.json(
      { error: 'ttl_seconds must be an integer >= 1' },
      { status: 400 }
    );
  }

  // Validate max_views
  if (
    max_views !== undefined &&
    (!Number.isInteger(max_views) || max_views < 1)
  ) {
    return NextResponse.json(
      { error: 'max_views must be an integer >= 1' },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();

  const paste: Paste = {
    content,
    remainingViews: max_views ?? null,
    expiresAt:
      ttl_seconds !== undefined
        ? Date.now() + ttl_seconds * 1000
        : null,
  };

  // Local dev: skip KV write
  if (process.env.NODE_ENV !== 'production') {
    return NextResponse.json({
      id,
      url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/p/${id}`,
    });
  }

  // Production: persist paste
  await kv.set(`paste:${id}`, paste);

  return NextResponse.json({
    id,
    url: `${process.env.NEXT_PUBLIC_BASE_URL}/p/${id}`,
  });
}

// Explicitly block unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
