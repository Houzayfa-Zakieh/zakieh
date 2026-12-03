# Zakieh

**أداة تنشئ مشروع Next.js أو React بهيكل المجلدات الذي تختاره، بعد الإجابة عن بضعة أسئلة.**

[English](README.md) · [المعماريات](docs/ARCHITECTURES.md) · [خارطة الطريق](ROADMAP.md) · [المساهمة](CONTRIBUTING.md)

> **الحالة: الإصدار v0.1.** النواة منفّذة ومختبرة. لم تُنشر Zakieh على npm بعد، لذا شغّلها حالياً من المصدر (انظر [التجربة من المصدر](#التجربة-من-المصدر)). تابع [خارطة الطريق](ROADMAP.md) لمعرفة القادم.

## لماذا وُجدت Zakieh

كلما بدأت مشروعاً جديداً كنت أقضي أول وقتي في الأشياء الصغيرة نفسها: إنشاء المجلدات، وتحديد مكان كل ملف، وإضافة الصفحات، وربط المسارات، وتعديل الإعداد حتى يصير مناسباً. لا شيء من ذلك صعب، لكنه كله يأخذ وقتاً، وكنت أكرره في كل مرة.

Zakieh هي حلي لهذه المشكلة. بدل بناء الهيكل نفسه يدوياً كل مرة، تجيب عن بضعة أسئلة فتحصل على مشروع مرتب بالطريقة التي تريدها وجاهز للعمل.

## ماذا تفعل

عند إنشاء مشروع تسألك Zakieh عن:

- إطار العمل: Next.js (App Router) أو React (Vite)
- اللغة: TypeScript أو JavaScript
- المعمارية: **TBA** (حسب نوع الملف) أو **FBA** (حسب الميزة) أو **Hybrid** (خليط من الاثنين)
- عدد صفحات الموقع وأسمائها
- أي الصفحات ديناميكية (مسار تفاصيل مثل `/products/[id]`) وأيها لها تخطيط (layout) خاص

ثم تعرض عليك شجرة المجلدات للتأكيد، وتنشئ المشروع، وتهيّئ git وتثبّت الحزم اختيارياً. المشروع الأساسي يُنشأ بالأدوات الرسمية (`create-next-app` و`create-vite`)، فيبقى متوافقاً مع آخر إصدارات الأطر.

وبعد ذلك تستطيع توسيع المشروع بنفس الهيكل:

```bash
zakieh add page about
zakieh add feature cart
```

## طريقة الاستخدام

بعد النشر على npm:

```bash
npm create zakieh@latest
```

وصيغة غير تفاعلية للسكربتات وأنظمة CI:

```bash
npm create zakieh@latest my-app -- --framework next --arch hybrid --pages home,about,contact --yes
```

خيارات مفيدة لأمر `create`: `--framework next|react` و`--lang ts|js` و`--arch tba|fba|hybrid` و`--pages a,b,c` و`--dynamic a,b` و`--layout a,b` و`--pm` و`--no-install` و`--no-git` و`--no-credit` (يحذف سطر النسبة من README المولَّد) و`--dry-run` و`-y`.

## التجربة من المصدر

المتطلبات: Node.js 20+ وpnpm.

```bash
git clone https://github.com/Houzayfa-Zakieh/zakieh.git
cd zakieh
pnpm install
pnpm build
node packages/zakieh/dist/bin.js create
```

## المعماريات

| | TBA | FBA | Hybrid |
| --- | --- | --- | --- |
| التنظيم | حسب نوع الملف | حسب الميزة/الصفحة | ميزات + طبقة مشتركة |
| الأنسب لـ | المشاريع الصغيرة | المشاريع المتوسطة والكبيرة | معظم المشاريع |

شجرة المجلدات الكاملة لكل معمارية، على React وNext.js، موجودة في [docs/ARCHITECTURES.md](docs/ARCHITECTURES.md).

## المساهمة

الأفكار وتقارير الأخطاء وطلبات الدمج مرحّب بها. يُرجى قراءة [CONTRIBUTING.md](CONTRIBUTING.md) أولاً.

## الرخصة

[MIT](LICENSE) © 2026 حذيفة زكيه (Houzayfa Zakieh)

## المطوّر

من تطوير **م. حذيفة زكيه (Houzayfa Zakieh)**، مطوّر واجهات أمامية — [zakieh.dev](https://zakieh.dev)
