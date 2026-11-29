import { NextResponse } from 'next/server';
import { db, getUser } from '@/lib/core';

export async function GET() {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'auth' }, { status: 401 });
  const { data } = await db().from('cvs').select('id,role,company,filename,status,saved,created_at').eq('user_id', u.id).order('created_at', { ascending: false }).limit(200);
  return NextResponse.json({ cvs: data || [] });
}
