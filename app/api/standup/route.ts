import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { SESSION_COOKIE, checkApiKey, sessionValid } from '@/lib/auth';
import { readCompanies, summarize, type LiveKind } from '@/lib/companies';

export const dynamic = 'force-dynamic';

/**
 * ستاند أب الصباحي — نفس الحكاية اللي بتتقال في تاب «بيحصل دلوقتي»، بس نص واحد
 * يتقرا من غير ما حد يفتح اللوحة.
 *
 * كل سطر هنا جاي من حاجة على اللوحة فعلًا: حدث في العرض الحي، سؤال في صندوق
 * القرارات، أو شغلة مستنية مراجعة. مفيش صياغة من عند اللوحة، ومفيش رقم متوقع:
 * اللي مفيش عليه حاجة بيقول «مفيش».
 *
 * GET /api/standup            → آخر ٢٤ ساعة
 * GET /api/standup?hours=48   → نافذة أوسع
 */

const NO_STORE = { headers: { 'cache-control': 'no-store' } };

const KIND_LABEL: Record<LiveKind, string> = {
  assign: 'توزيع',
  deliver: 'تسليم',
  review: 'مراجعة',
  decision: 'قرار',
  limits: 'حدود',
  memory: 'ذاكرة',
  hire: 'توظيف',
  fire: 'فصل',
  inbox: 'صندوق',
  'inbox-answer': 'رد',
  company: 'شركة',
};

function cairoDay(d: Date) {
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(d);
}

export async function GET(req: Request) {
  const jar = await cookies();
  const ok = (await sessionValid(jar.get(SESSION_COOKIE)?.value)) || checkApiKey(req.headers.get('x-api-key'));
  if (!ok) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const url = new URL(req.url);
  const hours = Math.min(168, Math.max(1, Number(url.searchParams.get('hours') || 24) || 24));
  const now = new Date();
  const since = new Date(now.getTime() - hours * 3600 * 1000);

  const doc = await readCompanies();
  const summary = summarize(doc);

  const moved = (doc.events || []).filter((e) => new Date(e.at).getTime() >= since.getTime());
  const waitingInbox = (doc.inbox || []).filter((i) => i.status === 'open');
  const waitingReview = (doc.jobs || []).filter((j) => !j.simulated && j.status === 'delivered');
  const queued = (doc.jobs || []).filter((j) => !j.simulated && j.status === 'queued');
  const decisions = (doc.decisions || []).filter((d) => new Date(d.at).getTime() >= since.getTime());

  const lines: string[] = [];
  lines.push('ستاند أب ' + cairoDay(now));
  lines.push('');

  lines.push('اتحرك في آخر ' + hours + ' ساعة (' + moved.length + '):');
  if (moved.length === 0) lines.push('— مفيش حركة مسجلة.');
  else {
    moved.slice(0, 8).forEach((e) => {
      lines.push('— ' + (KIND_LABEL[e.kind] || e.kind) + ': ' + e.text);
    });
    if (moved.length > 8) lines.push('— وفيه ' + (moved.length - 8) + ' حدث كمان في السجل الحي.');
  }
  lines.push('');

  lines.push('مستني منك (' + (waitingInbox.length + waitingReview.length) + '):');
  if (waitingInbox.length + waitingReview.length === 0) lines.push('— مفيش حاجة مستنية قرارك.');
  else {
    waitingInbox.slice(0, 5).forEach((i) => lines.push('— سؤال: ' + i.question));
    if (waitingInbox.length > 5) lines.push('— وفيه ' + (waitingInbox.length - 5) + ' سؤال كمان في صندوق القرارات.');
    waitingReview.slice(0, 5).forEach((j) => lines.push('— شغلة مستنية مراجعة: ' + j.title));
    if (waitingReview.length > 5) lines.push('— وفيه ' + (waitingReview.length - 5) + ' شغلة كمان مستنية مراجعة.');
  }
  lines.push('');

  lines.push('في الطابور (' + queued.length + '):');
  if (queued.length === 0) lines.push('— مفيش شغل في الطابور.');
  else queued.slice(0, 5).forEach((j) => lines.push('— ' + j.title));
  lines.push('');

  lines.push('الصورة الكبيرة: ' + summary.companies + ' شركة · ' + summary.roles + ' دور · ' + summary.jobs + ' شغلة مفتوحة.');
  lines.push('قرارات اتسجلت في نفس المدة: ' + decisions.length + '.');

  return NextResponse.json(
    {
      generatedAt: now.toISOString(),
      hours,
      text: lines.join('\n'),
      counts: {
        moved: moved.length,
        waitingInbox: waitingInbox.length,
        waitingReview: waitingReview.length,
        queued: queued.length,
        decisions: decisions.length,
        ...summary,
      },
    },
    NO_STORE,
  );
}
