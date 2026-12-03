import { NextResponse } from 'next/server';
import { db, getUser } from '@/lib/core';
import { buildDocx } from '@/lib/docx';
import { buildPdf } from '@/lib/pdf';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  if (!u.plan_active) return NextResponse.json({ error: 'Activate your plan to download.', code: 'pay' }, { status: 402 });
  const { data } = await db().from('cvs').select('filename,content,template').eq('id', params.id).eq('user_id', u.id).maybeSingle();
  if (!data) return NextResponse.json({ error: 'not found' }, { status: 404 });
  const pdf = new URL(req.url).searchParams.get('format') === 'pdf';
  const buf = pdf ? await buildPdf(data.content, data.template) : await buildDocx(data.content, data.template);
  return new NextResponse(buf as any, {
    headers: {
      'content-type': pdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'content-disposition': `attachment; filename="${data.filename}.${pdf ? 'pdf' : 'docx'}"`,
    },
  });
}
