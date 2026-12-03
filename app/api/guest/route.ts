import { NextResponse } from 'next/server';
import { db, getGuestId, fitsOnePage, maskCv } from '@/lib/core';

export const runtime = 'nodejs';

// State for the /try screen. The browser only ever gets the top half of the CV as real text.
export async function GET() {
  const gid = getGuestId();
  if (!gid) return NextResponse.json({ status: 'none' });
  const { data: g } = await db().from('guest_runs').select('content,filename,jd,resume_filename,claimed').eq('id', gid).maybeSingle();
  if (!g || g.claimed) return NextResponse.json({ status: 'none' });
  const base = { jd: String(g.jd || '').slice(0, 400), resumeName: g.resume_filename || 'resume' };
  if (!g.content?.name) return NextResponse.json({ status: 'pending', ...base });
  return NextResponse.json({ status: 'ready', ...base, cv: maskCv(g.content), filename: g.filename, fits: fitsOnePage(g.content) });
}
