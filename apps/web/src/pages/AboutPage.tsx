import { API_VERSION } from '@shamsia/shared';

const API_ROWS: ReadonlyArray<{ method: string; path: string; description: string }> = [
  { method: 'GET', path: '/v1/cities', description: 'قائمة المدن مع متوسط الإشعاع السنوي وبيانات الشبكة والديزل' },
  { method: 'GET', path: '/v1/cities/:city', description: 'ملف مدينة كامل: 12 شهرًا من ساعات الذروة الشمسية' },
  { method: 'GET', path: '/v1/appliances*', description: 'كتالوج الأجهزة مدمج في الواجهة من الحزمة المشتركة' },
  { method: 'POST', path: '/v1/size', description: 'تصميم نظام كامل من قائمة الأجهزة (نقي، بلا مصادقة)' },
  { method: 'GET', path: '/v1/reports?city&limit', description: 'تقارير التركيبات المعتمدة' },
  { method: 'POST', path: '/v1/reports', description: 'تقرير مجتمعي جديد (محدود المعدل، يُراجع قبل النشر)' },
  { method: 'POST', path: '/v1/reports/ingest', description: 'استلام مباشر من شريك (رأس X-API-Key)' },
  { method: 'GET', path: '/v1/admin/reports', description: 'لوحة المراجعة (رأس Authorization: Bearer)' },
  { method: 'POST', path: '/v1/admin/reports/:id/approve · reject', description: 'اعتماد أو رفض تقرير' },
  { method: 'POST', path: '/v1/admin/api-keys', description: 'إصدار مفتاح شريك موثوق' },
  { method: 'GET', path: '/v1/meta', description: 'دليل الثوابت: المدن، الأجهزة، أنواع البطاريات' },
  { method: 'GET', path: '/health', description: 'فحص حيوية الخدمة' },
];

/** عن شمسية: القصة والمنهجية وواجهة الـ API وسياسة البيانات. */
export function AboutPage(): JSX.Element {
  return (
    <div>
      <section className="card">
        <h2 className="text-sm font-bold">لماذا «شمسية»؟</h2>
        <p className="mt-2 text-xs leading-6 text-slate-300">
          انقطاع الكهرباء في اليمن ليس حدثًا استثنائيًا بل روتين يومي، وحل الأسرة الأكثر شيوعًا هو
          الطاقة الشمسية — لكن قرارات الشراء تُتخذ اليوم بالكلام والحدس: كم لوحًا؟ أي بطارية؟ كم
          التكلفة العادلة؟ «شمسية» تجعل هذه القرارات حسابية شفافة: تدخل أجهزتك الفعلية فتحصل على
          تصميم كامل (ألواح، بطارية، عاكس) بأرقام مفسَّرة، ومقارنة صريحة بكلفة الديزل، وتقارير
          تركيبات حقيقية من مجتمعك لتعرف السعر العادل في مدينتك.
        </p>
        <p className="mt-2 text-xs leading-6 text-slate-300">
          كل الرياضيات في حزمة مشتركة واحدة تخدم الخادم والتطبيق معًا — لذا تعمل الحاسبة على جهازك
          مباشرة حتى دون اتصال، وتنشر أي خدمة فوق API عام موثق بعقود Zod.
        </p>
      </section>

      <section className="card mt-4">
        <h2 className="text-sm font-bold">سياسة البيانات — شفافية أولًا</h2>
        <p className="mt-2 text-xs leading-6 text-slate-300">
          بيانات الإشعاع الشمسي وأسعار المكونات وكلفة الديزل في هذه النسخة مرجعية تجريبية موسومة
          DEMO في كل استجابة: حتمية وقابلة للتحقق ومناسبة للتجربة والتطوير، لكنها ليست أرقامًا
          معتمدة للاشتراء الشرائي. عند اكتمال شراكات موثوقة (مركّبون وجهات أبحاث) تُستبدل طبقة
          البيانات دون تغيير أي عقد برمجي — لأنها معزولة خلف منفذ واحد في المعمارية.
        </p>
      </section>

      <section className="card mt-4">
        <h2 className="text-sm font-bold">واجهة API</h2>
        <table className="mt-3 w-full text-right text-[11px]">
          <thead>
            <tr className="text-slate-400">
              <th className="pb-2">الطريقة</th>
              <th className="pb-2">المسار</th>
              <th className="pb-2">الوصف</th>
            </tr>
          </thead>
          <tbody>
            {API_ROWS.map((row) => (
              <tr key={row.path} className="border-t border-white/5">
                <td className="py-1.5 font-bold text-sun-300">{row.method}</td>
                <td className="py-1.5 font-mono text-[10px]" dir="ltr">{row.path}</td>
                <td className="py-1.5 text-slate-400">{row.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card mt-4">
        <h2 className="text-sm font-bold">التقنية والترخيص</h2>
        <p className="mt-2 text-xs leading-6 text-slate-300">
          NestJS + Fastify + SQLite على الخادم بمعمارية نظيفة رباعية الطبقات، React + Vite + Tailwind
          في واجهة PWA كاملة الأهلية، وحزمة عقود Zod مشتركة واحدة. مشروع مفتوح المصدر تحت رخصة MIT
          على GitHub — نسخة الـ API الحالية: v{API_VERSION}.
        </p>
        <a
          className="mt-3 inline-block text-xs text-sun-400 underline"
          href="https://github.com/Alqudimi/shamsia"
          target="_blank"
          rel="noreferrer"
        >
          مستودع المشروع على GitHub
        </a>
      </section>
    </div>
  );
}
