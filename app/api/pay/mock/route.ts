import { NextResponse } from 'next/server';
import { db, getUser } from '@/lib/core';

// TEMPORARY: simulates a successful payment. Replace with a real gateway checkout + verified webhook.
export async function POST() {
  if (process.env.PAYMENTS_MODE !== 'mock') return NextResponse.json({ error: 'Payments are not enabled yet.' }, { status: 400 });
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const now = new Date();
  const end = new Date(now.getTime() + 30 * 86400000);
  await db().from('app_users').update({
    plan_active: true, cycle_start: now.toISOString(), cycle_end: end.toISOString(), gens_used: 0, spent_paise: 0,
  }).eq('id', u.id);
  return NextResponse.json({ ok: true });
}
