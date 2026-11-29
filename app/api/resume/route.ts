import { NextResponse } from 'next/server';
import { db, getUser } from '@/lib/core';

export const runtime = 'nodejs';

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

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const fd = await req.formData();
  const file = fd.get('file') as File | null;
  let text = String(fd.get('text') || '');
  let filename = 'pasted-resume.txt';
  try {
    if (file && file.size) {
      if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'File is over 5 MB.' }, { status: 400 });
      text = await extract(file);
      filename = file.name.slice(0, 120);
    }
  } catch {
    return NextResponse.json({ error: 'Could not read that file. Try PDF, DOCX or paste the text.' }, { status: 400 });
  }
  text = text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 15000);
  if (text.length < 150) return NextResponse.json({ error: 'That looks too short to be a resume.' }, { status: 400 });
  await db().from('resumes').upsert({ user_id: u.id, filename, text, updated_at: new Date().toISOString() });

  // Prefill contact details if empty
  const prefs = { ...(u.prefs || {}) };
  const email = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0];
  const phone = text.match(/(\+?\d[\d\s-]{8,14}\d)/)?.[0];
  const li = text.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_%-]+/i)?.[0];
  if (!prefs.email && email) prefs.email = email;
  if (!prefs.phone && phone) prefs.phone = phone.trim();
  if (!prefs.linkedin && li) prefs.linkedin = li;
  await db().from('app_users').update({ prefs }).eq('id', u.id);
  return NextResponse.json({ ok: true, filename, chars: text.length, prefs });
}
