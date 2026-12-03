import { NextResponse } from 'next/server';
import { db, callModel, cleanCv, fitsOnePage, fileName, setGuest, getGuestId, ipHash } from '@/lib/core';
import { SYSTEM, STAGE } from '@/lib/prompts';

export const runtime = 'nodejs';
export const maxDuration = 60;

const err = (m: string, status: number, code?: string) => NextResponse.json({ error: m, code }, { status });
const DAILY_CAP = Number(process.env.GUEST_DAILY_CAP || 150);

async function extract(file: File): Promise<string> {
  const buf = Buffer.from(await file.arrayBuffer());
  const n = file.name.toLowerCase();
  if (n.endsWith('.pdf')) {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await extractText(pdf, { mergePages: true });
    return String(text);
  }
  if (n.endsWith('.docx')) {
    const mammoth: any = await import('mammoth');
    const m = mammoth.default || mammoth;
    return (await m.extractRawText({ buffer: buf })).value;
  }
  return buf.toString('utf8');
}

// Restore the visitor's free CV after a refresh
export async function GET() {
  const gid = getGuestId();
  if (!gid) return NextResponse.json({ cv: null });
  const { data: g } = await db().from('guest_runs').select('content,filename,role,company,claimed').eq('id', gid).maybeSingle();
  if (!g || g.claimed || !g.content?.name) return NextResponse.json({ cv: null });
  return NextResponse.json({ cv: g.content, filename: g.filename, fits: fitsOnePage(g.content) });
}

export async function POST(req: Request) {
  const hash = ipHash(req);
  const { data: used } = await db().from('guest_runs').select('id').eq('ip_hash', hash).maybeSingle();
  if (used) return err('Your free CV has been used. Sign in to tailor more.', 429, 'used');
  const since = new Date(Date.now() - 86400000).toISOString();
  const { count } = await db().from('guest_runs').select('id', { count: 'exact', head: true }).gte('created_at', since);
  if ((count || 0) >= DAILY_CAP) return err('Free tries are busy right now. Please sign in or try again tomorrow.', 503, 'busy');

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
      text = await extract(file);
      rname = file.name.slice(0, 120);
    }
  } catch { return err('Could not read that file. Try PDF, DOCX or paste the text.', 400); }
  text = text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 15000);
  if (text.length < 150) return err('Add your resume first (upload or paste).', 400);

  // reserve the free run (unique ip_hash blocks a second parallel try)
  const ins = await db().from('guest_runs').insert({ ip_hash: hash, resume_filename: rname, resume_text: text, jd }).select('id').single();
  if (ins.error) return err('Your free CV has been used. Sign in to tailor more.', 429, 'used');
  const gid = ins.data.id;

  let out;
  try {
    out = await callModel(SYSTEM, `RESUME:\n${text}\n\nJOB DESCRIPTION:\n${jd}\n\nPROFILE DETAILS:\n{}`, STAGE.direct, 2800);
  } catch {
    await db().from('guest_runs').delete().eq('id', gid);
    return err('The tailor is busy right now. Please try again in a moment.', 502);
  }
  const cv = cleanCv(out.json);
  const role = String(out.json.role || '').slice(0, 80), company = String(out.json.company || '').slice(0, 80);
  const filename = fileName(cv.name, role, company);
  await db().from('guest_runs').update({ content: cv, role, company, filename, cost_paise: out.paise }).eq('id', gid);
  await db().from('usage_events').insert({ user_id: null, stage: 'guest', input_tokens: out.usage.input, cache_write: out.usage.cacheWrite, cache_read: out.usage.cacheRead, output_tokens: out.usage.output, cost_paise: out.paise });
  setGuest(gid);
  return NextResponse.json({ cv, filename, fits: fitsOnePage(cv) });
}
