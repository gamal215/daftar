/* «مشاريع مقترحة»: projects checked one by one on GitHub before listing.
   Every entry carries the numbers read at verification time and the official
   repo URL. Nothing is included from an aggregator page, and anything that did
   not verify was left out (dralshehri/hijri-converter and linuxscout/arudy
   returned 404 on 14 Dec 2026, so they are not here). */
export const PICKS_READ_AT = { iso: '2026-12-14T15:17:00+02:00', ar: '١٤ ديسمبر ٢٠٢٦، ٣:١٧ م' };

export const PICKS = [
  {
    repo: 'anuraghazra/github-readme-stats',
    name: 'GitHub Readme Stats',
    url: 'https://github.com/anuraghazra/github-readme-stats',
    live: 'https://github-readme-stats.vercel.app',
    field: 'صفحة إحصاءات لحساب GitHub',
    stars: 79841, license: 'MIT', pushed: '2026-12-11', forks: 38338, archived: false,
    reason: 'أشهر مشروع في نفس فكرة دَفْتَر: ياخد بيانات حساب GitHub ويحوّلها لكارت أو صورة. مفتوح MIT، ومحدّث النهاردة، وله نسخة لايف شغالة — أقوى مرجع لو عايز تشوف إيه اللي الناس بتستخدمه فعلًا.'
  },
  {
    repo: 'kpdecker/jsdiff',
    name: 'jsdiff',
    url: 'https://github.com/kpdecker/jsdiff',
    live: null,
    field: 'مقارنة نصوص',
    stars: 9235, license: 'BSD-3-Clause', pushed: '2026-12-08', forks: 567, archived: false,
    reason: 'المكتبة المرجعية لمقارنة النصوص في JavaScript. نفس سؤال فَرق: إيه اللي اتغير بين نسختين. ترخيص BSD-3 يسمح بالاستخدام التجاري، ومحدّثة من ٦ أيام.'
  },
  {
    repo: 'CAMeL-Lab/camel_tools',
    name: 'CAMeL Tools',
    url: 'https://github.com/CAMeL-Lab/camel_tools',
    live: null,
    field: 'أدوات معالجة اللغة العربية',
    stars: 603, license: 'MIT', pushed: '2026-10-14', forks: 103, archived: false,
    reason: 'أدوات عربية من مختبر CAMeL في جامعة نيويورك أبوظبي: تطبيع، تشكيل، جذور. المرجع الأكاديمي اللي أي أداة عربية جدّية بتتقارن بيه، ومفتوح MIT.'
  },
  {
    repo: 'linuxscout/pyarabic',
    name: 'PyArabic',
    url: 'https://github.com/linuxscout/pyarabic',
    live: null,
    field: 'تطبيع النص العربي',
    stars: 498, license: 'GPL-3.0', pushed: '2026-01-16', forks: 96, archived: false,
    reason: 'أقدم وأشهر مكتبة عربية للتطبيع والتشكيل والحروف. ترخيصها GPL-3.0 — ده مهم: استخدام كودها في مشروع مقفول مش مسموح، فبتتقرا للفهم مش للنسخ.'
  },
  {
    repo: 'hunspell/hunspell',
    name: 'Hunspell',
    url: 'https://github.com/hunspell/hunspell',
    live: 'http://hunspell.github.io/',
    field: 'تصحيح الإملاء',
    stars: 2638, license: 'LGPL-2.1', pushed: '2026-12-09', forks: 290, archived: false,
    reason: 'المحرك اللي ورا التصحيح الإملائي في LibreOffice وFirefox، وفيه قواميس عربية. المرجع الحقيقي لأي أداة تصحيح زي صحيح وراصد، وله موقع لايف.'
  }
];
