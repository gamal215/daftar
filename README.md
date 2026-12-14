# دَفْتَر (Daftar)

![دَفْتَر — مشاريع GitHub بالعربي في صفحة واحدة](assets/screenshot.png)


[English below ↓](#english)

صفحة واحدة بتقرا مشاريعك على GitHub وتوريها بالعربي: كل مشروع في كارت، واللغة والنجوم وآخر تحديث، وبحث وتصفية باللغة وترتيب.

**اللينك:** https://gamal215.github.io/daftar/

ملاحظات دراسة المشاريع التانية (داخلية، مش جزء من الموقع): `LEARNINGS.md`.

**ليه:** صفحات GitHub نفسها إنجليزي وزحمة على الموبايل. دَفْتَر بيقرا من GitHub API مباشرة (من غير مفتاح ولا حساب)، بيرتّب المشاريع، وبيخزّن آخر نتيجة على جهازك عشان تفتح بسرعة وتشتغل ولو النت قطع.

**الاستخدام:** افتح اللينك، أو `?u=اسم-المستخدم` لأي حساب تاني على GitHub. الصفحة من غير مكتبات، من غير تتبّع، ومن غير أي طلب غير `api.github.com`.

**الحدود:** GitHub بيسمح بـ٦٠ طلب في الساعة للزائر من غير تسجيل دخول. الصفحة بتخزّن النتيجة ١٠ دقايق، فلو ظهرت رسالة «مش قادر أحدّث»، اللي تحت بيانات قديمة متخزّنة.

## English

One page that reads a GitHub account and shows its projects in Arabic: a card per repo with language, stars and last update, plus search, language filter and sorting.

Live: https://gamal215.github.io/daftar/ — use `?u=<username>` for any account. No libraries, no tracking, and the only network call is `api.github.com`.

MIT licensed. © جمال أيمن

النسخة المحفوظة اللي بتظهر لو GitHub رفض الطلبات: `data/gamal215.json`، وبتتجدّد بـ`tools/refresh-snapshot.py`.
