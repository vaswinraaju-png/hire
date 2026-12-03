import { NextResponse } from 'next/server';
import { db, setGuest, getGuestId, ipHash } from '@/lib/core';
import { extractFile, cleanText } from '@/lib/extract';

export const runtime = 'nodejs';
export const maxDuration = 30;
const err = (m: string, status: number, code?: string) => NextResponse.json({ error: m, code }, { status });
const DAILY_CAP = Number(process.env.GUEST_DAILY_CAP || 150);

// Quick step: read the resume, reserve the free run, then the browser moves to /try (no AI call here).
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null);
  if (!fd) return err('Bad request', 400);
  const jd = String(fd.get('jd') || '').slice(0, 12000);
  if (jd.length < 80) return err('Paste the full job description first.', 400);
  const file = fd.get('file') as File | null;
  let text = String(fd.get('text') || '');
  let rname = 'pasted-resume.txt';
  try {
    if (file && file.size) {
      if (file.size > 5 * 1024 * 1024) return err('File is over 5 MB.', 400);
      text = await extractFile(file);
      rname = file.name.slice(0, 120);
    }
  } catch { return err('Could not read that file. Try PDF, DOCX or paste the text.', 400); }
  text = cleanText(text);
  if (text.length < 150) return err('Add your resume first (upload or paste).', 400);

  const hash = ipHash(req);
  const gid = getGuestId();
  const { data: ex } = await db().from('guest_runs').select('id,content,claimed').eq('ip_hash', hash).maybeSingle();
  if (ex) {
    if (gid === ex.id && !ex.claimed) {
      if (!ex.content?.name) await db().from('guest_runs').update({ jd, resume_text: text, resume_filename: rname }).eq('id', ex.id);
      return NextResponse.json({ ok: true });
    }
    return err('Your free CV has been used. Sign in to tailor more.', 429, 'used');
  }
  const since = new Date(Date.now() - 86400000).toISOString();
  const { count } = await db().from('guest_runs').select('id', { count: 'exact', head: true }).gte('created_at', since);
  if ((count || 0) >= DAILY_CAP) return err('Free tries are busy right now. Please sign in or try again tomorrow.', 503, 'busy');
  const ins = await db().from('guest_runs').insert({ ip_hash: hash, resume_filename: rname, resume_text: text, jd }).select('id').single();
  if (ins.error) return err('Your free CV has been used. Sign in to tailor more.', 429, 'used');
  setGuest(ins.data.id);
  return NextResponse.json({ ok: true });
}
