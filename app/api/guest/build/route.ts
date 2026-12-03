import { NextResponse } from 'next/server';
import { db, callModel, cleanCv, fitsOnePage, fileName, getGuestId, maskCv } from '@/lib/core';
import { SYSTEM, STAGE } from '@/lib/prompts';

export const runtime = 'nodejs';
export const maxDuration = 60;
const err = (m: string, status: number, code?: string) => NextResponse.json({ error: m, code }, { status });

export async function POST() {
  const gid = getGuestId();
  if (!gid) return err('Start from the homepage first.', 400, 'none');
  const { data: g } = await db().from('guest_runs').select('*').eq('id', gid).eq('claimed', false).maybeSingle();
  if (!g) return err('Start from the homepage first.', 400, 'none');
  if (g.content?.name) return NextResponse.json({ cv: maskCv(g.content), filename: g.filename, fits: fitsOnePage(g.content) });
  // lock so a double call cannot spend twice
  const lock = await db().from('guest_runs').update({ cost_paise: -1 }).eq('id', gid).eq('cost_paise', 0).select('id');
  if (!lock.data?.length) return err('Still working on it. Please wait a moment.', 409, 'wait');

  let out;
  try {
    out = await callModel(SYSTEM, `RESUME:\n${g.resume_text}\n\nJOB DESCRIPTION:\n${g.jd}\n\nPROFILE DETAILS:\n{}`, STAGE.direct, 2800);
  } catch {
    await db().from('guest_runs').update({ cost_paise: 0 }).eq('id', gid);
    return err('The tailor is busy right now. Please try again in a moment.', 502);
  }
  const cv = cleanCv(out.json);
  const role = String(out.json.role || '').slice(0, 80), company = String(out.json.company || '').slice(0, 80);
  const filename = fileName(cv.name, role, company);
  await db().from('guest_runs').update({ content: cv, role, company, filename, cost_paise: out.paise }).eq('id', gid);
  await db().from('usage_events').insert({ user_id: null, stage: 'guest', input_tokens: out.usage.input, cache_write: out.usage.cacheWrite, cache_read: out.usage.cacheRead, output_tokens: out.usage.output, cost_paise: out.paise });
  return NextResponse.json({ cv: maskCv(cv), filename, fits: fitsOnePage(cv) });
}
