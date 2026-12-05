import { NextResponse } from 'next/server';
import { db, getUser, callModel, cleanCv, fitsOnePage, fileName, CYCLE_BUDGET_PAISE, CYCLE_GEN_CAP } from '@/lib/core';
import { SYSTEM, STAGE } from '@/lib/prompts';

export const runtime = 'nodejs';
export const maxDuration = 60;

const err = (m: string, status: number, code?: string) => NextResponse.json({ error: m, code }, { status });

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return err('Please sign in again.', 401, 'auth');
  if (!u.plan_active) return err('Your plan is not active.', 402, 'pay');
  if (u.spent_paise >= CYCLE_BUDGET_PAISE) return err('You have used this cycle\'s tailoring allowance. It renews with your next billing cycle.', 429, 'cap');

  const b = await req.json().catch(() => ({}));
  const stage = b.stage;
  const jd = String(b.jd || '').slice(0, 12000);
  if (!['questions', 'plan', 'build'].includes(stage)) return err('Bad request', 400);
  if (jd.length < 80) return err('Paste the full job description first.', 400);
  if (stage === 'build' && u.gens_used >= CYCLE_GEN_CAP) return err('You have used all your tailors this cycle. They renew with your next billing cycle.', 429, 'cap');

  const { data: r } = await db().from('resumes').select('text').eq('user_id', u.id).maybeSingle();
  if (!r) return err('Upload your resume first.', 400, 'resume');

  const answers = Array.isArray(b.answers) ? b.answers.slice(0, 6).map((a: any) => `Q: ${String(a.q).slice(0, 300)}\nA: ${String(a.a).slice(0, 500)}`).join('\n') : '';
  const context = `RESUME:\n${r.text}\n\nJOB DESCRIPTION:\n${jd}\n\nPROFILE DETAILS:\n${JSON.stringify((({ template, ...x }: any) => x)(u.prefs || {}))}`;

  const instruction = stage === 'questions' ? STAGE.questions : stage === 'plan' ? STAGE.plan(answers) : STAGE.build(answers, JSON.stringify(b.plan || {}).slice(0, 3000));
  const maxTokens = stage === 'questions' ? 700 : stage === 'plan' ? 900 : 2800;

  let out;
  try {
    out = await callModel(SYSTEM, context, instruction, maxTokens);
  } catch {
    return err('The tailor is busy right now. Please try again in a moment.', 502);
  }
  const { json, usage, paise } = out;

  await db().from('app_users').update({ spent_paise: u.spent_paise + paise }).eq('id', u.id);
  await db().from('usage_events').insert({ user_id: u.id, stage, input_tokens: usage.input, cache_write: usage.cacheWrite, cache_read: usage.cacheRead, output_tokens: usage.output, cost_paise: paise });

  if (stage === 'questions') {
    return NextResponse.json({ role: String(json.role || ''), company: String(json.company || ''), questions: (json.questions || []).slice(0, 5).map(String) });
  }
  if (stage === 'plan') {
    return NextResponse.json({ plan: json });
  }

  const cv = cleanCv(json);
  const role = String(b.plan?.role || b.role || '');
  const company = String(b.plan?.company || b.company || '');
  let base = fileName(cv.name || u.name, role, company);
  const { count } = await db().from('cvs').select('id', { count: 'exact', head: true }).eq('user_id', u.id).like('filename', base + '%');
  const filename = count ? `${base}_v${count + 1}` : base;
  const ins = await db().from('cvs').insert({ user_id: u.id, role, company, filename, jd, content: cv, cost_paise: paise, template: u.prefs?.template || 'classic' }).select('id').single();
  if (ins.error) return err('Could not save your CV. Please try again.', 500);
  await db().from('app_users').update({ gens_used: u.gens_used + 1 }).eq('id', u.id);
  return NextResponse.json({ id: ins.data.id, cv, filename, fits: fitsOnePage(cv), template: u.prefs?.template || 'classic' });
}
