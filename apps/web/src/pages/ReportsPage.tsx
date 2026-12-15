import { useState } from 'react';
import {
  CITY_CODES,
  CITY_NAMES_AR,
  formatYer,
  type City,
  type ListReportsResponse,
} from '@shamsia/shared';
import { EmptyView, ErrorView, LoadingView, SourceBadge } from '../components/StateViews';
import { api } from '../lib/api';
import { readCache, writeCache } from '../lib/cache';
import { useAsync } from '../lib/hooks';

interface FormState {
  city: City;
  systemKw: string;
  batteryKwh: string;
  totalCostYer: string;
  installerName: string;
  notes: string;
  submitterName: string;
}

const EMPTY_FORM: FormState = {
  city: 'SANAA',
  systemKw: '',
  batteryKwh: '',
  totalCostYer: '',
  installerName: '',
  notes: '',
  submitterName: '',
};

/** التقارير: قائمة التركيبات المعتمدة + نموذج مشاركة تركيب جديد (يُراجع قبل النشر). */
export function ReportsPage(): JSX.Element {
  const [filterCity, setFilterCity] = useState<City | ''>('');

  const listResult = useAsync<ListReportsResponse>(async () => {
    const key = `reports:${filterCity}`;
    const cached = readCache<ListReportsResponse>(key);
    const response = await api
      .reports({ city: filterCity || undefined, limit: 20 })
      .catch(() => {
        if (cached) {
          return cached;
        }
        throw new Error('تعذر جلب التقارير — تحقق من اتصالك');
      });
    writeCache(key, response);
    return response;
  });

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submit = async (): Promise<void> => {
    setSubmitState('sending');
    setSubmitError(null);
    try {
      await api.submitReport({
        payload: {
          city: form.city,
          systemKw: Number(form.systemKw),
          batteryKwh: Number(form.batteryKwh || 0),
          totalCostYer: Number(form.totalCostYer),
          installerName: form.installerName.trim() || undefined,
          notes: form.notes.trim() || undefined,
        },
        submitter: form.submitterName.trim() ? { name: form.submitterName.trim() } : undefined,
      });
      setSubmitState('sent');
      setForm(EMPTY_FORM);
      listResult.reload();
    } catch (error) {
      setSubmitState('error');
      setSubmitError(error instanceof Error ? error.message : 'فشل الإرسال');
    }
  };

  return (
    <div>
      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">تركيبات موثقة من المجتمع</h2>
          <select
            aria-label="تصفية بالمدينة"
            className="select-input w-32"
            value={filterCity}
            onChange={(event) => setFilterCity(event.target.value as City | '')}
          >
            <option value="">كل المدن</option>
            {CITY_CODES.map((code) => (
              <option key={code} value={code}>{CITY_NAMES_AR[code]}</option>
            ))}
          </select>
        </div>
        <div className="mt-3">
          {listResult.state === 'loading' ? <LoadingView /> : null}
          {listResult.state === 'error' ? (
            <ErrorView message={listResult.error ?? ''} onRetry={listResult.reload} />
          ) : null}
          {listResult.data && listResult.data.reports.length === 0 ? (
            <EmptyView label="لا توجد تقارير معتمدة بعد لهذه المدينة — كن أول من يشارك تركيبه." />
          ) : null}
          {listResult.data
            ? listResult.data.reports.map((report) => (
                <article key={report.id} className="mt-2 rounded-xl border border-white/10 bg-night-900/60 p-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">{report.cityAr}</h3>
                    <SourceBadge source={report.source} />
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    نظام {report.systemKw} ك.و · بطارية {report.batteryKwh} ك.و.س ·{' '}
                    <span className="text-sun-300">{formatYer(report.totalCostYer)}</span> ({formatYer(report.costPerKwYer)} لكل ك.و)
                  </p>
                  {report.installerName ? (
                    <p className="mt-1 text-[11px] text-slate-400">المركّب: {report.installerName}</p>
                  ) : null}
                  {report.notes ? <p className="mt-1 text-[11px] text-slate-400">{report.notes}</p> : null}
                  <p className="mt-1 text-[10px] text-slate-500">{report.recordedAt.slice(0, 10)}</p>
                </article>
              ))
            : null}
        </div>
      </section>

      <section className="card mt-4">
        <h2 className="text-sm font-bold">شارك تركيبك</h2>
        <p className="mt-1 text-[11px] text-slate-400">
          يُخزن تقريرك قيد المراجعة ولا يُنشر إلا بعد موافقة الإدارة — بلا حساب وبلا بيانات شخصية إلزامية.
        </p>
        {submitState === 'sent' ? (
          <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            تم استلام تقريرك بنجاح — سيظهر هنا بعد المراجعة. شكرًا لمساهمتك.
          </div>
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Field label="المدينة">
            <select
              className="select-input"
              value={form.city}
              onChange={(event) => setForm({ ...form, city: event.target.value as City })}
            >
              {CITY_CODES.map((code) => (
                <option key={code} value={code}>{CITY_NAMES_AR[code]}</option>
              ))}
            </select>
          </Field>
          <Field label="قدرة النظام (ك.و)">
            <input
              className="number-input"
              type="number"
              min={0.1}
              max={100}
              step={0.1}
              value={form.systemKw}
              onChange={(event) => setForm({ ...form, systemKw: event.target.value })}
            />
          </Field>
          <Field label="سعة البطارية (ك.و.س)">
            <input
              className="number-input"
              type="number"
              min={0}
              step={0.5}
              value={form.batteryKwh}
              onChange={(event) => setForm({ ...form, batteryKwh: event.target.value })}
            />
          </Field>
          <Field label="الكلفة الإجمالية (ر.ي)">
            <input
              className="number-input"
              type="number"
              min={1}
              value={form.totalCostYer}
              onChange={(event) => setForm({ ...form, totalCostYer: event.target.value })}
            />
          </Field>
          <Field label="اسم المركّب (اختياري)">
            <input
              className="number-input"
              type="text"
              maxLength={80}
              value={form.installerName}
              onChange={(event) => setForm({ ...form, installerName: event.target.value })}
            />
          </Field>
          <Field label="اسمك (اختياري)">
            <input
              className="number-input"
              type="text"
              maxLength={60}
              value={form.submitterName}
              onChange={(event) => setForm({ ...form, submitterName: event.target.value })}
            />
          </Field>
        </div>
        <Field label="ملاحظات (اختياري)">
          <textarea
            className="number-input"
            rows={2}
            maxLength={400}
            value={form.notes}
            onChange={(event) => setForm({ ...form, notes: event.target.value })}
          />
        </Field>
        {submitState === 'error' && submitError ? (
          <p className="mt-2 text-xs text-red-300">{submitError}</p>
        ) : null}
        <button
          type="button"
          disabled={submitState === 'sending'}
          onClick={() => void submit()}
          className="mt-3 rounded-xl bg-sun-500 px-5 py-2 text-sm font-bold text-night-900 hover:bg-sun-400 disabled:opacity-50"
        >
          {submitState === 'sending' ? 'جارٍ الإرسال…' : 'أرسل التقرير'}
        </button>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }): JSX.Element {
  return (
    <div>
      <span className="label-text">{label}</span>
      {children}
    </div>
  );
}
