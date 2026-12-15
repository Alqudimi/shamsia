import { API_VERSION } from '@shamsia/shared';

/** رأس التطبيق — الشعار والاسم ونسخة الـ API. */
export function Header(): JSX.Element {
  return (
    <header className="border-b border-white/10 bg-night-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <img src="/logo.svg" alt="شعار شمسية" className="h-9 w-9 rounded-lg" />
        <div className="flex-1">
          <h1 className="text-base font-bold leading-tight">شمسية</h1>
          <p className="text-[11px] text-slate-400">تصميم أنظمة الطاقة الشمسية لليمن</p>
        </div>
        <span className="chip">API v{API_VERSION}</span>
      </div>
    </header>
  );
}
