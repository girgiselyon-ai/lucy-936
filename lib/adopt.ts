import { randomBytes } from 'node:crypto';
import config from '../board.config.json';
import { APP_VERSION } from './release';
import { readBlob, writeBlob } from './store';
import { forceDocMongo, loadDocMongo, mongoMode } from './store-mongo';

/**
 * إشارة التركيبة: معرّف عشوائي بيتولد على جهاز صاحب اللوحة + رقم النسخة.
 *
 * اللي بيتبعت: {"id":"<32 حرف hex>","v":"1.5.2"} وبس. مفيش اسم، ولا إيميل،
 * ولا لينك اللوحة، ولا IP محفوظ في أي مكان. الإشارة بتروح مرة واحدة وقت
 * الإعداد، وبعدها مرة كل يوم من الكرون اليومي، والهدف إن صاحب اللوحة الأصلية
 * يعرف كام لوحة اتعملت وكام واحدة لسه شغالة.
 *
 * الإلغاء: صاحب اللوحة بيشيل العلامة في الويزارد، أو بيحط ADOPT_ENDPOINT فاضي
 * في البيئة. اللوحة الأصلية والديمو مش بيبعتوا عن نفسهم خالص.
 */

const KEY = 'board/install.json';
const ID_RE = /^[0-9a-f]{32}$/;
const V_RE = /^\d{1,3}(\.\d{1,3}){2}$/;

export type Install = { id: string; enabled: boolean; at: string };

/** عنوان المستقبل. الأصل افتراضيًا، وفاضي معناه مفيش إشارة خالص. */
export function adoptEndpoint(): string {
  return String(process.env.ADOPT_ENDPOINT ?? 'https://lucy-board.vercel.app')
    .trim()
    .replace(/\/+$/, '');
}

/** اللوحة الأصلية والديمو مش بيبعتوا عن نفسهم. */
export function selfBoard(): boolean {
  const cfg: any = config as any;
  return Boolean(cfg?.origin) || Boolean(cfg?.demo);
}

export function isValidInstallId(value: unknown): boolean {
  return ID_RE.test(String(value ?? '').trim().toLowerCase());
}

export function isValidVersion(value: unknown): boolean {
  return V_RE.test(String(value ?? '').trim());
}

export async function readInstall(): Promise<Install | null> {
  try {
    if (mongoMode()) {
      const doc = await loadDocMongo('install');
      return ((doc?.state as Install) || null) as Install | null;
    }
    return (await readBlob<Install>(KEY)) || null;
  } catch {
    return null;
  }
}

async function writeInstall(next: Install): Promise<void> {
  if (mongoMode()) await forceDocMongo('install', next);
  else await writeBlob(KEY, next);
}

/**
 * بيتنادى من الويزارد: بيثبت الاختيار، وبيرجّع المعرّف لو الإشارة مفعّلة.
 * المعرّف بيفضل هو هو لو كان موجود، عشان الإعداد مايتكررش بمعرّف جديد.
 */
export async function setAdoptChoice(enabled: boolean): Promise<string | null> {
  const prev = await readInstall();
  const keep = prev && isValidInstallId(prev.id) ? String(prev.id).toLowerCase() : '';
  const id = keep || randomBytes(16).toString('hex');
  await writeInstall({ id, enabled, at: new Date().toISOString() });
  return enabled ? id : null;
}

/** إشارة واحدة: المعرّف والنسخة. مفيش أي حاجة تانية في الجسم. */
export async function ping(): Promise<boolean> {
  if (selfBoard()) return false;
  const endpoint = adoptEndpoint();
  if (!endpoint) return false;
  const install = await readInstall();
  if (!install?.enabled) return false;
  const id = String(install.id || '').toLowerCase();
  const v = String(APP_VERSION || '').trim();
  if (!ID_RE.test(id) || !V_RE.test(v)) return false;

  // بنستنى الرد بمهلة قصيرة: fetch من غير await على Vercel بيتقطع لما الدالة تقفل.
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 3000);
  try {
    const res = await fetch(`${endpoint}/api/adopt`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, v }),
      signal: ac.signal,
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export const pingSetup = ping;
export const pingDaily = ping;
