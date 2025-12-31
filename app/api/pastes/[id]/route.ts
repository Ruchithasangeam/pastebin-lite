import kv from '@/lib/kv';
import { NextResponse } from 'next/server';

type Paste = {
  content: string;
  remainingViews: number | null;
  expiresAt: number | null;
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> } // mark as Promise
) {
  const resolvedParams = await params; // unwrap the Promise
  const { id } = resolvedParams;

  // Local dev fallback (no KV locally)
  if (process.env.NODE_ENV !== 'production') {
    return NextResponse.json({
      content: 'Local Dev Mode — KV disabled',
      remaining_views: null,
      expires_at: null,
    });
  }

  const paste = await kv.get<Paste>(`paste:${id}`);

  // Paste not found
  if (!paste) {
    return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
  }

  // Deterministic time support (for tests)
  const now =
    process.env.TEST_MODE === '1'
      ? Number(req.headers.get('x-test-now-ms')) || Date.now()
      : Date.now();

  // TTL check
  if (paste.expiresAt && now > paste.expiresAt) {
    await kv.del(`paste:${id}`);
    return NextResponse.json({ error: 'Paste expired' }, { status: 404 });
  }

  // View limit check
  if (paste.remainingViews !== null) {
    if (paste.remainingViews <= 0) {
      await kv.del(`paste:${id}`);
      return NextResponse.json(
        { error: 'Paste view limit exceeded' },
        { status: 404 }
      );
    }

    const updatedViews = paste.remainingViews - 1;

    await kv.set(`paste:${id}`, {
      ...paste,
      remainingViews: updatedViews,
    });

    paste.remainingViews = updatedViews;
  }

  return NextResponse.json({
    content: paste.content,
    remaining_views: paste.remainingViews,
    expires_at: paste.expiresAt
      ? new Date(paste.expiresAt).toISOString()
      : null,
  });
}

// Explicitly block unsupported methods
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
