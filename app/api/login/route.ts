import { NextResponse } from 'next/server';
import { db, setSession, claimGuest } from '@/lib/core';

const tries = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 'x';
  const now = Date.now();
  const rec = tries.get(ip);
  if (rec && now - rec.t < 600000 && rec.n >= 10) return NextResponse.json({ error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 });

  const { code, name } = await req.json().catch(() => ({}));
  const nm = String(name || '').trim().slice(0, 60);
  const expected = process.env.ACCESS_CODE;
  if (!expected || String(code || '').trim() !== expected || !nm) {
    tries.set(ip, { n: (rec && now - rec.t < 600000 ? rec.n : 0) + 1, t: rec && now - rec.t < 600000 ? rec.t : now });
    return NextResponse.json({ error: 'Invalid code or name.' }, { status: 401 });
  }
  const key = nm.toLowerCase();
  let { data: u } = await db().from('app_users').select('*').eq('name_key', key).maybeSingle();
  if (!u) {
    const r = await db().from('app_users').insert({ name: nm, name_key: key }).select('*').single();
    if (r.error) return NextResponse.json({ error: 'Could not sign in.' }, { status: 500 });
    u = r.data;
  }
  setSession(u.id);
  try { await claimGuest(u.id); } catch {}
  return NextResponse.json({ ok: true, planActive: u.plan_active });
}
