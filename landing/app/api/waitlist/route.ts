import { NextRequest, NextResponse } from 'next/server';
import { waitlistDb } from '@/lib/db';

// Simple email regex — good enough for a waitlist form
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name } = body as { email?: string; name?: string };

    // Validate
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }
    if (!EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (email.trim().length > 254) {
      return NextResponse.json({ error: 'Email address is too long.' }, { status: 400 });
    }

    // Check duplicate
    if (waitlistDb.exists(email)) {
      // Return 200 so we don't leak whether email exists — just say "you're in"
      return NextResponse.json({
        ok:      true,
        message: "You're already on the list! We'll reach out soon.",
        already: true,
      });
    }

    // Add to waitlist
    const entry = waitlistDb.add(email, name);
    const total = waitlistDb.count();

    return NextResponse.json({
      ok:      true,
      message: "You're on the list! We'll be in touch soon.",
      position: total,
      already:  false,
    }, { status: 201 });

  } catch (err) {
    console.error('[waitlist] error:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}

// GET — return the current count (for social proof counter)
export async function GET() {
  try {
    const count = waitlistDb.count();
    return NextResponse.json({ count });
  } catch (err) {
    return NextResponse.json({ count: 0 });
  }
}
