'use client';

/**
 * «الخطط والاشتراك» — الأربع خطط بسعرها المعتمد، في مكان منفصل تمامًا عن تاب
 * الخطط. تاب الخطط بتاع المستخدم وشغله، وممنوع فيه أي حاجة عن أسعارنا.
 *
 * الأرقام هنا من العرض المعتمد (١٧ ديسمبر ٢٠٢٦) بالحرف: المجاني ٠، الدفعة
 * الواحدة ٧٩ دولار (٤٬٣٠٠ جنيه)، المتابعة ٩ دولار شهريًا (٤٩٠ جنيه) أو ٩٠
 * دولار سنويًا (٤٬٩٠٠ جنيه)، والمدعوم ٠. أي رقم مش في العرض مش مكتوب هنا.
 */

const SITE = 'https://lucy936-site.vercel.app';
const REPO = 'https://github.com/girgiselyon-ai/lucy-936';

type Tier = {
  key: 'free' | 'onetime' | 'monthly' | 'supported';
  name: string;
  price: string;
  note: string;
  line: string;
  points: string[];
  foot?: string;
  cta: { href: string; label: string };
  featured?: boolean;
};

const TIERS: Tier[] = [
  {
    key: 'free',
    name: 'مجاني',
    price: '٠',
    note: 'مفيش فلوس، ومفيش كارت',
    line: 'اللوحة كاملة على حسابك إنت. نفس اللي في الريبو، من غير نسخة مقطوعة.',
    points: [
      'اللوحة الكاملة وكل التابات، من غير حد أقصى للاستخدام',
      'الكود من GitHub، والتحديثات بتيجي معاه',
      'حساباتك وبياناتك عندك: قاعدة بياناتك ومفاتيحك',
      'برومبت التركيب الذاتي لو عايز تركّب بنفسك',
      'الديمو شغال للتجربة قبل ما تركّب أي حاجة',
    ],
    cta: { href: REPO, label: 'الريبو على GitHub' },
  },
  {
    key: 'onetime',
    name: 'دفعة واحدة مدى الحياة',
    price: '٧٩ دولار',
    note: '٤٬٣٠٠ جنيه، مرة واحدة',
    line: 'بنركّبها معاك في جلسة واحدة، وبنمشي خطوة بخطوة على حساباتك إنت.',
    points: [
      'جلسة تركيب موجّهة ٩٠ دقيقة، واحد لواحد',
      'التركيب على حساباتك إنت (GitHub وVercel وMongoDB)',
      'نقل بياناتك من ذاكرة إنستنكت بموافقتك على كل بند',
      'مراجعة أمان بتشيك ليست',
      'متابعة إصلاح أي عطل في التركيب ٣٠ يوم',
      'بعد كده تحديثات مجانية زي أي مستخدم مجاني',
    ],
    cta: { href: `${SITE}/contact`, label: 'اطلب الجلسة' },
  },
  {
    key: 'monthly',
    name: 'متابعة شهرية',
    price: '٩ دولار شهريًا',
    note: '٤٩٠ جنيه · أو ٩٠ دولار سنويًا (٤٬٩٠٠ جنيه)',
    line: 'للي ركّب بنفسه وعايز حد يسنده. السنوي هو الافتراضي، والتوفير فيه حقيقي.',
    points: [
      'دعم أولوية على واتساب، برد خلال ٤٨ ساعة عمل',
      'مساعدة في التحديثات',
      'تعديل مخصص واحد كل شهر (تاب، بالطة، فلتر)',
      'فحص نسخة احتياطية شهري',
      'من غير تركيب — دي مساندة، مش تنصيب',
    ],
    foot: 'مقدم، من غير خصم تلقائي، وتذكير قبل التجديد بـ٣ أيام.',
    cta: { href: `${SITE}/contact`, label: 'اطلب المتابعة' },
    featured: true,
  },
  {
    key: 'supported',
    name: 'مدعوم',
    price: '٠',
    note: 'بطلب، ومفيش أوراق',
    line: 'للي محتاج اللوحة ومش قادر يدفع: نفس اللوحة، ونفس التركيب، ونفس المتابعة سنة.',
    points: [
      'نفس اللوحة الكاملة، من غير نسخة ناقصة',
      'نفس التركيب الموجّه',
      'نفس المتابعة لمدة سنة',
      'الطلب من صفحة التواصل بإقرار بسيط بكلمتك، من غير أوراق ولا إثبات دخل',
      'كل ٣ عمليات دفع بتدفع مقعد مدعوم، بسقف ٢٠ مقعد في السنة الأولى',
    ],
    cta: { href: `${SITE}/contact`, label: 'اطلب من صفحة التواصل' },
  },
];

export default function SubscriptionPlanet() {
  return (
    <div className="sub-wrap">
      <div className="glass sub-intro">
        <p>
          اللوحة نفسها واحدة في الأربع. اللي بيتغير هو مين بيركّب، ومين بيتابع، ومين بيدفع. المجاني مش نسخة ناقصة،
          والمدعوم هو نفس اللي في الدفعة الواحدة بالظبط.
        </p>
        <p className="hint">
          دي أسعار Lucy936 بس، مالهاش علاقة بشغلك ولا ببياناتك. تاب «الخطط» حاجة تانية خالص: خططك إنت وبنودها.
        </p>
      </div>

      <div className="sub-grid">
        {TIERS.map((t) => (
          <article key={t.key} className={`glass sub-card${t.featured ? ' featured' : ''}`} data-tier={t.key}>
            <header className="sub-head">
              <h3>{t.name}</h3>
              <div className="sub-price">
                <b>{t.price}</b>
                <span>{t.note}</span>
              </div>
            </header>
            <p className="sub-line">{t.line}</p>
            <ul className="sub-points">
              {t.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {t.foot ? <p className="sub-foot">{t.foot}</p> : null}
            <a className="btn-sm primary sub-cta" href={t.cta.href} target="_blank" rel="noreferrer">
              {t.cta.label}
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
