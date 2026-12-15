import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { Dashboard } from './pages/Dashboard';
import { ReportsPage } from './pages/ReportsPage';

/** هيكل التطبيق — صفحة واحدة عربية RTL مع تنقل سفلي للجوال. */
export function App(): JSX.Element {
  return (
    <BrowserRouter>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/size" element={<CalculatorPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={
              <div className="card mt-10 text-center">
                <p className="text-lg font-bold">الصفحة غير موجودة</p>
                <p className="mt-2 text-sm text-slate-400">
                  عُد إلى <a className="text-sun-400" href="/">الصفحة الرئيسية</a>.
                </p>
              </div>
            }
          />
        </Routes>
      </main>
      <BottomNav />
    </BrowserRouter>
  );
}
