import { NextResponse } from 'next/server';
import { db, getUser, CYCLE_GEN_CAP } from '@/lib/core';

export async function GET() {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const { data: r } = await db().from('resumes').select('filename').eq('user_id', u.id).maybeSingle();
  return NextResponse.json({
    name: u.name, planActive: u.plan_active, gensUsed: u.gens_used, cap: CYCLE_GEN_CAP,
    cycleEnd: u.cycle_end, hasResume: !!r, resumeName: r?.filename || null, prefs: u.prefs || {},
    mock: process.env.PAYMENTS_MODE === 'mock',
  });
}
