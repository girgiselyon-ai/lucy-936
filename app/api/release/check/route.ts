import { NextResponse } from 'next/server';
import { APP_VERSION } from '@/lib/release';
import { checkApiKey } from '@/lib/auth';
import { loadState } from '@/lib/store';
import { brandLocked, buildNotice, latestRelease } from '@/lib/release-notice';

export const dynamic = 'force-dynamic';

/**
 * فحص الإصدار: هل فيه نسخة أحدث من الريبو الأصلي؟
 *
 * بيقرا آخر Release منشور من GitHub (الريبو public، مفيش مفتاح)، ويقارنه
 * بـ APP_VERSION اللي شغالة. مبيعملش أي تحديث بنفسه — التطبيق بيتم في البناء
 * (scripts/update.mjs) لأن ملفات الكود مش بتتكتب وقت التشغيل على Vercel.
 *
 * الحماية: CRON_SECRET (الكرون اليومي) أو أي مفتاح من مفاتيح اللوحة.
 */
export async function GET(req: Request) {
  const bearer = req.headers.get('authorization') || '';
  const secret = process.env.CRON_SECRET || '';
  const okCron = Boolean(secret) && bearer === `Bearer ${secret}`;
  const okKey = checkApiKey(req.headers.get('x-api-key'));
  if (!okCron && !okKey) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const board = await loadState().catch(() => null);
  if (!brandLocked(board)) {
    return NextResponse.json({
      ok: true,
      locked: true,
      current: APP_VERSION,
      latest: '',
      updateAvailable: false,
      note: 'قفل الهوية مقفول على اللوحة دي: مفيش فحص ومفيش تحديث بيتطبق.',
    });
  }

  const info = await latestRelease();
  if (!info) {
    return NextResponse.json(
      { ok: false, current: APP_VERSION, error: 'مش عارفة أوصل للريبو الأصلي.' },
      { status: 502 },
    );
  }
  const notice = buildNotice(info, { locked: false, deployHook: Boolean(process.env.DEPLOY_HOOK_URL) });
  return NextResponse.json({
    ok: true,
    ...notice,
    notes: info.body.slice(0, 2000),
    how: notice.updateAvailable ? notice.steps.join(' ') : 'اللوحة على آخر إصدار.',
  });
}
