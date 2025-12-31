import { NextResponse } from 'next/server';
import kv from '@/lib/kv';

export async function GET() {
  // Local dev: KV may not be configured
  if (process.env.NODE_ENV !== 'production') {
    return NextResponse.json({ ok: true });
  }

  try {
    // Lightweight persistence check
    await kv.ping();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

// Block unsupported methods
export async function POST() {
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
