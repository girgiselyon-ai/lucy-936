'use client';

import { useEffect, useState } from 'react';

/**
 * اليوم card: three tasks, chosen from the real board, ticked from here.
 * Nothing is added to the board and nothing is invented: the card reads the
 * tasks that already exist and writes a done status like any other edit.
 */
import type { Board } from '@/lib/types';
import { pickTodayMix, weekReview, cairoWeekday, type Pick } from '@/lib/today';
import { BOARD_TZ } from '@/lib/board-config';

const STATUS_LABEL: Record<string, string> = {
  not_started: 'لسه مفتوح',
  in_progress: 'شغال عليه',
  blocked: 'متوقف',
  waiting: 'مستني',
  done: 'خلص',
};

function dayLabel() {
  const d = new Date();
  const name = new Intl.DateTimeFormat('ar-EG', { timeZone: BOARD_TZ, weekday: 'long' }).format(d);
  return name;
}

export default function TodayCard({
  board,
  owner,
  onDone,
  onOpen,
}: {
  board: Board;
  owner: string;
  onDone: (p: Pick) => void;
  onOpen: (projectId: string) => void;
}) {
  const { picks, total, missing } = pickTodayMix(board, 3, owner);
  const friday = cairoWeekday() === 5;
  const week = friday ? weekReview(board) : null;

  // ستاند أب الصباحي: نفس اللي في العرض الحي، بس نص واحد جاهز للقراءة أو النسخ.
  const [standup, setStandup] = useState<{ text: string; at: string } | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    fetch('/api/standup', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live && d && typeof d.text === 'string') setStandup({ text: d.text, at: d.generatedAt });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return (
    <section className="today-wrap">

      {standup ? (
        <div className="glass today-card standup-card">
          <div className="today-head">
            <div>
              <span className="today-kicker">ستاند أب الصباحي</span>
              <h2 className="today-title">اللي اتحرك واللي مستني منك</h2>
            </div>
            <button
              className="btn-sm"
              onClick={() => {
                navigator.clipboard?.writeText(standup.text);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              }}
            >
              {copied ? 'اتنسخ' : 'كوبي'}
            </button>
          </div>
          <pre className="standup-text">{standup.text}</pre>
          <p className="today-foot">نفس الأحداث اللي في العرض الحي، ونفس صندوق القرارات، ونفس الشغل المستني مراجعة. النص ده هو اللي بيتبعت في الميعاد.</p>
        </div>
      ) : null}
      <div className="glass today-card">
        <div className="today-head">
          <div>
            <span className="today-kicker">النهاردة · {dayLabel()}</span>
            <h2 className="today-title">تلات حاجات بس</h2>
          </div>
          <span className="today-count mono">{picks.length} من {total} مفتوح</span>
        </div>

        {picks.length === 0 ? (
          <p className="hint">مفيش تاسكات مفتوحة على اللوحة دلوقتي.</p>
        ) : (
          <div className="today-rows">
            {picks.map((t) => (
              <div className="today-row" key={t.taskId}>
                <button className="today-box" aria-label={'خلّص ' + t.title} onClick={() => onDone(t)} title="علّم إنها خلصت" />
                <div className="today-body">
                  <span className="today-task">{t.title}</span>
                  <span className="today-meta">
                    {t.projectName}
                    {t.stepName ? ' / ' + t.stepName : ''}
                    {' · ' + (STATUS_LABEL[t.status] || t.status)}
                    {t.due ? ' · ' + t.due : ''}
                  </span>
                </div>
                <span className={'today-reason' + (t.reason === 'مستني منك' ? ' me' : '')}>{t.reason}</span>
                <button className="btn-sm" onClick={() => onOpen(t.projectId)}>افتح</button>
              </div>
            ))}
          </div>
        )}
        <p className="today-foot">
          واحد مستني منك، واحد واقف، واحد شغال — من التاسكات اللي على اللوحة نفسها. لو كوم منهم فاضي، بياخد من الأقرب
          ليه. مش أكتر من تلاتة، ومش أكتر من تاسك واحد من كل مشروع.
          {missing.length ? ' · مفيش دلوقتي: ' + missing.join(' / ') : ''}
        </p>
      </div>

      {week ? (
        <div className="glass today-card week-card">
          <div className="today-head">
            <div>
              <span className="today-kicker">مراجعة الأسبوع · الجمعة</span>
              <h2 className="today-title">إيه اللي اتحرك وإيه اللي واقف</h2>
            </div>
          </div>
          <div className="week-stats">
            <span className="week-stat"><b className="mono">{week.doneThisWeek}</b> خلصوا الأسبوع ده</span>
            <span className="week-stat"><b className="mono">{week.movedThisWeek}</b> اتلمسوا</span>
            <span className="week-stat"><b className="mono">{week.stuck}</b> واقفين</span>
            <span className="week-stat"><b className="mono">{week.waitingOnHim}</b> مستنيين منك</span>
          </div>
          {week.doneTitles.length ? (
            <div className="week-list">
              <span className="today-kicker">اتقفلوا</span>
              {week.doneTitles.map((t) => <span className="week-line" key={t}>{t}</span>)}
            </div>
          ) : null}
          {week.stuckTitles.length ? (
            <div className="week-list">
              <span className="today-kicker">واقفين</span>
              {week.stuckTitles.map((t) => <span className="week-line" key={t}>{t}</span>)}
            </div>
          ) : null}
          {week.nextPick ? (
            <div className="week-next">
              <span className="today-kicker">حاجة واحدة للأسبوع الجاي</span>
              <span className="week-next-task">{week.nextPick.title}</span>
              <span className="today-meta">{week.nextPick.projectName} · {week.nextPick.reason}</span>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

