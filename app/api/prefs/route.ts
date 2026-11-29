import { NextResponse } from 'next/server';
import { db, getUser } from '@/lib/core';

const KEYS = ['city', 'phone', 'email', 'linkedin', 'relocation', 'targetRoles', 'noticePeriod'];

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const prefs: any = {};
  KEYS.forEach((k) => { if (b[k]) prefs[k] = String(b[k]).slice(0, 200); });
  if (u.prefs?.template) prefs.template = u.prefs.template;
  await db().from('app_users').update({ prefs }).eq('id', u.id);
  return NextResponse.json({ ok: true, prefs });
}
