import { NextResponse } from 'next/server';
import { getAuth } from '@/lib/auth';
import { loadState } from '@/lib/store';
import { brandLocked, buildNotice, latestRelease, type ReleaseInfo } from '@/lib/release-notice';

export const dynamic = 'force-dynamic';

/**
 * تنبيه النسخة الجديدة للوحة نفسها (بجلسة صاحب اللوحة، مش بمفتاح).
 *
 * بيقرا آخر إصدار من GitHub، ولو فيه أحدث من اللي شغال بيرجّع سطر التغيير
 * وخطوات التحديث. لو قفل الهوية مقفول، مفيش فحص خالص وبيرجّع locked.
 */

let cache: { info: ReleaseInfo | null; at: number } = { info: null, at: 0 };
const TTL = 10 * 60 * 1000;

export async function GET() {
  const noStore = { headers: { 'cache-control': 'no-store' } };
  if (!(await getAuth())) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const board = await loadState().catch(() => null);
  if (!brandLocked(board)) {
    return NextResponse.json(buildNotice(null, { locked: true, deployHook: false }), noStore);
  }
  if (!cache.info || Date.now() - cache.at > TTL) {
    cache = { info: await latestRelease(), at: Date.now() };
  }
  return NextResponse.json(
    buildNotice(cache.info, { locked: false, deployHook: Boolean(process.env.DEPLOY_HOOK_URL) }),
    noStore,
  );
}
