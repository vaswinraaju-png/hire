import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import { cookies } from 'next/headers';

// ---------- db ----------
let _c: any;
export function db(): any {
  if (!_c) _c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  return _c;
}

// ---------- session (signed cookie) ----------
const secret = () => process.env.SESSION_SECRET || 'dev-secret';
const mac = (v: string) => crypto.createHmac('sha256', secret()).update(v).digest('hex');
export function setSession(uid: string) {
  cookies().set('sid', uid + '.' + mac(uid), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
}
export function clearSession() { cookies().delete('sid'); }
export async function getUser(): Promise<any | null> {
  const c = cookies().get('sid')?.value;
  if (!c) return null;
  const [uid, sig] = c.split('.');
  if (!uid || !sig) return null;
  const exp = mac(uid);
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  const { data } = await db().from('app_users').select('*').eq('id', uid).maybeSingle();
  if (!data) return null;
  if (data.plan_active && data.cycle_end && new Date(data.cycle_end) < new Date()) {
    await db().from('app_users').update({ plan_active: false }).eq('id', uid);
    data.plan_active = false;
  }
  return data;
}

// ---------- guest (one free run per IP) ----------
export function setGuest(id: string) {
  cookies().set('gid', id + '.' + mac('g' + id), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 });
}
export function getGuestId(): string | null {
  const c = cookies().get('gid')?.value;
  if (!c) return null;
  const [id, sig] = c.split('.');
  if (!id || !sig) return null;
  const exp = mac('g' + id);
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  return id;
}
export function ipHash(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'x';
  return crypto.createHash('sha256').update(ip + secret()).digest('hex');
}
export async function claimGuest(userId: string) {
  const gid = getGuestId();
  if (!gid) return;
  const { data: g } = await db().from('guest_runs').select('*').eq('id', gid).eq('claimed', false).maybeSingle();
  cookies().delete('gid');
  if (!g || !g.content || !g.content.name) return;
  await db().from('cvs').insert({ user_id: userId, role: g.role, company: g.company, filename: g.filename, jd: g.jd, content: g.content, cost_paise: g.cost_paise, template: 'modern' });
  const { data: r } = await db().from('resumes').select('user_id').eq('user_id', userId).maybeSingle();
  if (!r && g.resume_text) await db().from('resumes').insert({ user_id: userId, filename: g.resume_filename || 'resume', text: g.resume_text });
  await db().from('guest_runs').update({ claimed: true }).eq('id', gid);
}

// ---------- cost ledger ----------
export const CYCLE_GEN_CAP = 100;
export const CYCLE_BUDGET_PAISE = Number(process.env.CYCLE_BUDGET_PAISE || 21100);
// Sonnet-class rates, USD per million tokens
const R = { input: 2, cacheWrite: 2.5, cacheRead: 0.2, output: 10 };
export function costPaise(u: { input: number; cacheWrite: number; cacheRead: number; output: number }) {
  const usd = (u.input * R.input + u.cacheWrite * R.cacheWrite + u.cacheRead * R.cacheRead + u.output * R.output) / 1e6;
  return Math.ceil(usd * Number(process.env.USD_INR || 90) * 100);
}

// ---------- model call ----------
export async function callModel(system: string, context: string, instruction: string, maxTokens: number) {
  const body: any = {
    model: process.env.CLAUDE_MODEL || 'claude-sonnet-5-5',
    max_tokens: maxTokens,
    system,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: context, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: instruction },
      ],
    }],
  };
  const effort = process.env.CLAUDE_EFFORT ?? 'low';
  if (effort && effort !== 'none') body.output_config = { effort };
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY || '', 'anthropic-version': '2023-06-01' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error('model error', res.status, (await res.text()).slice(0, 500));
    throw new Error('busy');
  }
  const j = await res.json();
  const text = (j.content || []).filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
  const u = j.usage || {};
  const usage = {
    input: u.input_tokens || 0, cacheWrite: u.cache_creation_input_tokens || 0,
    cacheRead: u.cache_read_input_tokens || 0, output: u.output_tokens || 0,
  };
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b < 0) throw new Error('bad');
  return { json: JSON.parse(text.slice(a, b + 1)), usage, paise: costPaise(usage) };
}

export * from './shared';
