/* «مشاريع نتعلم منها» — strong projects checked on GitHub before listing.
   Rule (Gamal, 14 Dec 2026): anything that does the same thing as one of our own
   tools is a competitor, not a pick — it does not belong here. Those are studied
   in docs/learnings.md instead. Everything here was opened on GitHub, is not
   archived, has a readable licence, and the numbers were read at the time below.
   Not included: svgdotjs/svg.js (licence shows as NOASSERTION on GitHub). */
export const PICKS_READ_AT = { iso: '2026-12-14T15:55:00+02:00', ar: '١٤ ديسمبر ٢٠٢٦، ٣:٥٥ م' };

export const PICKS = [
  {
    repo: 'excalidraw/excalidraw',
    name: 'Excalidraw',
    url: 'https://github.com/excalidraw/excalidraw',
    live: 'https://excalidraw.com',
    field: 'أدوات رسم في المتصفح',
    stars: 137403, license: 'MIT', pushed: '2026-12-14', forks: null, archived: false,
    reason: 'أقوى مثال على أداة بترسم في المتصفح من غير تسجيل: تفتح وتشتغل على طول، والملف بيحفظ نفسه محليًا. اللي بنتعلمه: إزاي أول شاشة تكون الأداة نفسها مش شرح ليها.'
  },
  {
    repo: 'shadcn-ui/ui',
    name: 'shadcn/ui',
    url: 'https://github.com/shadcn-ui/ui',
    live: 'https://ui.shadcn.com',
    field: 'مكوّنات واجهة',
    stars: 130587, license: 'MIT', pushed: '2026-12-10', forks: null, archived: false,
    reason: 'كل مكوّن ليه صفحة فيها شكل النتيجة والكود جنب بعض. اللي بنتعلمه: أي عنصر في الصفحة لازم يبان بالشكل اللي هيبقى عليه فعلًا، والكود يبقى تحتيه — مش العكس.'
  },
  {
    repo: 'tailwindlabs/heroicons',
    name: 'Heroicons',
    url: 'https://github.com/tailwindlabs/heroicons',
    live: 'https://heroicons.com',
    field: 'أيقونات SVG',
    stars: 23945, license: 'MIT', pushed: '2026-05-12', forks: null, archived: false,
    reason: 'مجموعة أيقونات صغيرة الحجم وواضحة، وكل أيقونة ليها معاينة على طول. اللي بنتعلمه: الأيقونة الواحدة الأنضف أحسن من العشرين، والحجم الصغير ميزة مش عيب.'
  },
  {
    repo: 'markdoc/markdoc',
    name: 'Markdoc',
    url: 'https://github.com/markdoc/markdoc',
    live: 'https://markdoc.dev',
    field: 'كتابة وتنسيق المحتوى',
    stars: 8539, license: 'MIT', pushed: '2026-12-09', forks: null, archived: false,
    reason: 'إزاي تخلي نص Markdown بسيط يطلع صفحة منظمة من غير محرر ثقيل. اللي بنتعلمه: README وصفحة المشروع هما أول انطباع — بنحسّنهم قبل ما نضيف أي حاجة جديدة.'
  }
];

/* Removed on 14 Dec 2026 because they do the same job as our own tools:
   anuraghazra/github-readme-stats (same as دَفْتَر), kpdecker/jsdiff (same as فَرق),
   CAMeL-Lab/camel_tools + linuxscout/pyarabic (same as تطبيع/تشكيل أدواتنا),
   hunspell/hunspell (same as صحيح وراصد).
   What we learned from each one is written down in docs/learnings.md. */
export const PICK_RULE = 'مفيش هنا أي مشروع بيعمل نفس فكرة مشاريعنا — اللي بيعمل نفس الحاجة بيتدرّس وناخد منه، ومبيتحطش كتوصية.';
