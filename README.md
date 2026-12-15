<div dir="rtl" align="center">

# شمسية

**صمّم نظامك الشمسي بأرقام مفسَّرة — لا بالكلام والحدس**

[![CI](https://github.com/Alqudimi/shamsia/actions/workflows/ci.yml/badge.svg)](https://github.com/Alqudimi/shamsia/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-%E2%89%A522-3c873a)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.base.json)

منصة يمنية مفتوحة المصدر لتصميم أنظمة الطاقة الشمسية: أدخل أجهزتك الفعلية فتحصل على
الألواح والبطارية والعاكس والتكلفة بأرقام واضحة، مع بيانات إشعاع شمسي لمدن يمنية،
ومقارنة صريحة بكلفة الديزل، وتقارير تركيبات مجتمعية تُراجع قبل النشر، وAPI عام للمطورين.

</div>

---

## لماذا «شمسية»؟

انقطاع الكهرباء في اليمن روتين يومي، والطاقة الشمسية هي الحل الأكثر انتشارًا — لكن قرار الشراء
تُتخذ اليوم بالكلام والحدس: كم لوحًا يكفي منزلي؟ أي بطارية أحتاج؟ هل السعر الذي عرضه عليّ
المركّب عادل؟ هذه الأسئلة تُحسم اليوم في مجموعات واتساب، بلا مصدر حسابي موحد أو واجهة برمجية
تخدم المركّبين أنفسهم.

«شمسية» تجعل القرار حسابيًا: استهلاكك الفعلي → تصميم كامل مُفسَّر سطرًا بسطر، ومقارنة واضحة
مع كلفة الديزل في مدينتك، وتقارير تركيبات من مجتمعك تعرف بها السعر العادل. عربية أولًا، خفيفة،
تعمل دون اتصال (PWA)، وبكود مفتوح يمكن لأي مجتمع يمني تشغيله وتطويره وربطه بخدماته عبر الـ API.

## المميزات

- **حاسبة تحجيم كاملة**: من قائمة أجهزتك (عدد × ساعات) إلى عدد الألواح وقدرتها، وسعة البطارية
  حسب أيام الاستقلالية وعمق التفريغ، والعاكس بحمل الذروة — بنفس المعادلات على الخادم والجهاز.
- **شهر التصميم الأسوأ**: يُحجَّم النظام على أضعف شهر في السنة ليعمل في كل الفصول، لا على متوسط مضلل.
- **مقارنة الديزل**: وفر سنوي تقديري لكل مدينة وفق كلفة كيلوواط الديزل المرجعية.
- **بيانات مدن يمنية**: منحنى إشعاع شهري لـ 11 مدينة، وساعات كهرباء الشبكة، موسومة DEMO بشفافية.
- **تقارير مجتمعية**: شارك تركيبك (قدرة/بطارية/كلفة) فيمر بمراجعة قبل النشر، وشركاء موثوقون
  بمفاتيح API ينشرون مباشرة مع مسار تدقيق كامل.
- **PWA كاملة**: تثبيت كتطبيق، تخزين مؤقت ذكي (Stale-While-Revalidate)، وحاسبة تعمل بلا شبكة.
- **API عام**: نقاط REST موثقة بعقود Zod مشتركة بين الخادم والواجهة.

## التشغيل السريع

المتطلبات: Node.js 22 أو أحدث.

```bash
# 1) استنساخ المستودع وتثبيت الاعتماديات (بنية monorepo بمجالات عمل npm)
git clone https://github.com/Alqudimi/shamsia.git
cd shamsia
npm install

# 2) إعداد متغيرات البيئة
cp apps/api/.env.example apps/api/.env
# مهم: عدّل ADMIN_TOKEN إلى قيمة عشوائية طويلة

# 3) تشغيل الخادم (يزرع بيانات تجريبية موسومة DEMO تلقائيًا عند أول إقلاع)
npm run dev:api     # http://localhost:3002/v1

# 4) تشغيل الواجهة (في نافذة ثانية)
npm run dev:web     # http://localhost:5174
```

البيانات التجريبية حتمية وموسومة بمصدر `DEMO` وتظهر في الواجهة بعلامة «بيانات تجريبية»
بوضوح — الأسعار والتقارير الحقيقية تُبنى من مشاركة المجتمع والشركاء الموثوقين.

### تشغيل الإنتاج عبر Docker

```bash
cp .env.example .env   # وحدّد ADMIN_TOKEN
npm run docker:up      # الواجهة على http://localhost:3000
```

## واجهة API

| الطريقة | المسار | الوصف |
| --- | --- | --- |
| GET | `/v1/cities` | قائمة المدن: متوسط الإشعاع السنوي، ساعات الشبكة، كلفة الديزل |
| GET | `/v1/cities/:city` | ملف مدينة كامل: 12 شهرًا من ساعات الذروة |
| POST | `/v1/size` | تصميم نظام كامل من قائمة الأجهزة (نقي، بلا مصادقة) |
| GET | `/v1/reports?city&limit` | تقارير التركيبات المعتمدة |
| POST | `/v1/reports` | تقرير مجتمعي جديد (محدود المعدل، يُراجع قبل النشر) |
| POST | `/v1/reports/ingest` | استلام مباشر من شريك (رأس `X-API-Key`) |
| GET | `/v1/admin/reports` | لوحة المراجعة (رأس `Authorization: Bearer`) |
| POST | `/v1/admin/reports/:id/approve` · `.../reject` | اعتماد أو رفض تقرير |
| POST | `/v1/admin/api-keys` | إصدار مفتاح شريك موثوق |
| GET | `/v1/meta` | دليل الثوابت: المدن، الأجهزة، أنواع البطاريات |
| GET | `/health` | فحص حيوية الخدمة |

أمثلة نداء جاهزة في ملف [docs/api.http](docs/api.http).

## هيكل المشروع

```text
shamsia/
├── apps/
│   ├── api/                 # خدمة REST — NestJS + Fastify
│   │   └── src/
│   │       ├── domain/          # النطاق: كيانات وكائنات قيمة وعقود مستودعات (بلا أطر)
│   │       ├── application/     # حالات الاستخدام والمنافذ (بلا أطر)
│   │       ├── infrastructure/  # SQLite، الذاكرة، حدود المعدل، التوقيت، التشفير
│   │       ├── presentation/    # المتحكمات، الحُرّاس، وفلتر الاستثناءات
│   │       └── bootstrap/       # زرع البيانات التجريبية
│   └── web/                 # واجهة PWA — React + Vite + Tailwind
│       └── src/
│           ├── lib/            # عميل API، التخزين المحلي، الخطافات
│           ├── components/      # البطاقات، المخططات (SVG خالص)، نتيجة التصميم
│           └── pages/          # الرئيسية، الحاسبة، التقارير، عن
├── packages/
│   └── shared/              # عقود Zod وثوابت ومحرك التصميم — مصدر الحقيقة الوحيد
└── .github/workflows/ci.yml # الفحص والاختبار والبناء تلقائيًا
```

## المعمارية

معمارية نظيفة (Clean Architecture) بأربع طبقات وقاعدة اعتماد صارمة: **النطاق لا يعرف
شيئًا عن أطر العمل أو قواعد البيانات**، وحالات الاستخدام تعتمد على منافذ (Ports) توفرها
محولات (Adapters) قابلة للتبديل — SQLite في الإنتاج، الذاكرة في الاختبارات، وPostgreSQL
غدًا دون تغيير سطر واحد في منطق الأعمال. محرك التصميم نفسه دالة نقية في الحزمة المشتركة،
لذا تعمل الحاسبة على جهاز المستخدم دون اتصال وبنفس دقة الخادم. التفاصيل الكاملة في
[ARCHITECTURE.md](ARCHITECTURE.md).

```mermaid
flowchart TD
    W[واجهة الويب PWA] --> API[REST API]
    API --> U[حالات الاستخدام]
    U --> D[نطاق الأعمال]
    S[محرك التصميم في الحزمة المشتركة] -. نقية .-> W
    S -. نقية .-> U
    R[تقارير المجتمع والشركاء] --> API
    U -. منافذ .-> I[البنية التحتية: SQLite / ذاكرة]
```

## الاختبارات والجودة

```bash
npm test        # اختبارات الوحدة (Vitest): محرك التصميم، الكيانات، حالات الاستخدام، حدود المعدل
npm run typecheck # فحص صارم للأنواع عبر كل الحزم
npm run lint    # ESLint بقواعد محدقة للأنواع
npm run build   # بناء الحزم الثلاث
```

## خارطة الطريق

- [ ] استبدال بيانات DEMO بقياسات معتمدة من شركاء (مركّبون وجهات أبحاث)
- [ ] بوت تليجرام لتقديم التصميم واستلام التقارير
- [ ] مقارنة عروض المركّبين حسب المدينة (سوق أسعار شفاف)
- [ ] محول PostgreSQL للنشر واسع النطاق
- [ ] مولد PDF: وثيقة تصميم جاهزة للمشاركة مع المركّب
- [ ] واجهة إنجليزية

## المساهمة

مرحبًا بكل مساهمة — بالكود أو بمشاركة تركيب حقيقي أو بمراجعة المعادلات الهندسية. ابدأ من
[CONTRIBUTING.md](CONTRIBUTING.md) وافتح قضية (Issue) لمناقشة أي فكرة قبل الإرسال.

## الترخيص

مشروع مفتوح المصدر تحت رخصة [MIT](LICENSE).

## المطور

**عبدالعزيز محمد القديمي** — صنعاء، اليمن
- GitHub: [Alqudimi](https://github.com/Alqudimi)
- البريد: abodx1234freey@gmail.com

---

<div dir="ltr" align="center">

## Shamsia (English)

**Open-source solar system sizing platform for Yemen.**

Turn your actual appliance usage into a complete, explained solar design — panels,
battery, inverter and cost — sized on the worst sun month so it works year-round,
with a transparent diesel-cost comparison, reviewed community installation reports
per city, and an offline-first PWA calculator that runs the exact same pure engine
as the server. A public REST API with shared Zod contracts and a clean architecture
codebase (Domain / Application / Infrastructure / Presentation) built to stay
maintainable as it grows. MIT licensed.

</div>
