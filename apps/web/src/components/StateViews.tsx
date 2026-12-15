/** مشاهد الحالة الموحدة — تحميل وخطأ وفراغ، بنفس الشكل في كل الصفحات. */

export function LoadingView({ label = 'جارٍ التحميل…' }: { label?: string }): JSX.Element {
  return (
    <div className="card mt-6 text-center text-sm text-slate-400" role="status">
      {label}
    </div>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry?: () => void }): JSX.Element {
  return (
    <div className="card mt-6 border-red-500/30 text-center">
      <p className="text-sm text-red-300">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg border border-white/10 bg-white/5 px-4 py-1.5 text-xs hover:bg-white/10"
        >
          إعادة المحاولة
        </button>
      ) : null}
    </div>
  );
}

export function EmptyView({ label }: { label: string }): JSX.Element {
  return (
    <div className="card mt-6 text-center text-sm text-slate-400">{label}</div>
  );
}

/** شارة مصدر البيانات — تجعل أصل كل رقم واضحًا بلا استثناء. */
export function SourceBadge({ source }: { source: 'DEMO' | 'COMMUNITY' | 'PARTNER' }): JSX.Element {
  const labels = { DEMO: 'بيانات تجريبية', COMMUNITY: 'مجتمعي', PARTNER: 'شريك موثوق' } as const;
  const styles = {
    DEMO: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
    COMMUNITY: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
    PARTNER: 'border-sky-400/40 bg-sky-400/10 text-sky-300',
  } as const;
  return <span className={`chip ${styles[source]}`}>{labels[source]}</span>;
}
