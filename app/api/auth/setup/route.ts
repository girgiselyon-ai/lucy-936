import { NextResponse } from 'next/server';
import { getAuth, setPassword, sessionValue, SESSION_COOKIE, SESSION_MAX_AGE } from '@/lib/auth';
import { pingSetup, setAdoptChoice } from '@/lib/adopt';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (await getAuth()) {
    return NextResponse.json({ error: 'already set up' }, { status: 409 });
  }
  let password = '';
  let owner = '';
  let adopt = true;
  try {
    const body = await req.json();
    password = String(body?.password ?? '');
    owner = String(body?.owner ?? '').trim();
    // الخيار اللي في الويزارد: بيتسأل قبل ما الإعداد يخلص، والافتراضي إنه يبعت.
    adopt = body?.adopt !== false;
  } catch {
    password = '';
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'password too short' }, { status: 400 });
  }
  if (owner.length < 2 || owner.length > 40) {
    return NextResponse.json({ error: 'owner name required' }, { status: 400 });
  }
  await setPassword(password, owner);
  // إشارة التركيبة: معرّف عشوائي + رقم النسخة، مرة واحدة، وبس.
  // لو صاحب اللوحة شال العلامة في الويزارد، مفيش معرّف بيتعمل ومفيش حاجة بتتبعت.
  await setAdoptChoice(adopt);
  if (adopt) await pingSetup();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await sessionValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}

