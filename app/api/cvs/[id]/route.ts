import { NextResponse } from 'next/server';
import { db, getUser, cleanCv } from '@/lib/core';
import { TPL_IDS } from '@/lib/templates';

const STATUS = ['tailored', 'applied', 'interview', 'offer'];

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const { data } = await db().from('cvs').select('id,role,company,filename,content,status,saved,template').eq('id', params.id).eq('user_id', u.id).maybeSingle();
  if (!data) return NextResponse.json({ error: 'not found' }, { status: 404 });
  return NextResponse.json(data);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const upd: any = {};
  if (typeof b.saved === 'boolean') upd.saved = b.saved;
  if (STATUS.includes(b.status)) upd.status = b.status;
  if (b.content && JSON.stringify(b.content).length < 60000) upd.content = cleanCv(b.content);
  if (TPL_IDS.includes(b.template)) {
    upd.template = b.template;
    await db().from('app_users').update({ prefs: { ...(u.prefs || {}), template: b.template } }).eq('id', u.id);
  }
  await db().from('cvs').update(upd).eq('id', params.id).eq('user_id', u.id);
  return NextResponse.json({ ok: true });
}
