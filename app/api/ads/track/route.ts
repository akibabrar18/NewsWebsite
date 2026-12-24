import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const type = body?.type === 'click' ? 'click' : 'impression';

    if (!id) {
      return NextResponse.json({ error: 'Missing ad id' }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, skipped: true });
    }

    const rpc =
      type === 'click' ? 'increment_ad_click' : 'increment_ad_impression';
    await supabase.rpc(rpc, { p_ad_id: id });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
