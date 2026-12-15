/**
 * أدوات تنسيق مشتركة — نفس الصيغة على الخادم وفي الواجهة حتى لا تختلف الأرقام.
 * الأرقام تُعرض بفواصل لاتينية (أوضح في السياق الاقتصادي) مع الوحدة العربية.
 */

/** تنسيق مبلغ بالريال اليمني: 1,731,062 ر.ي */
export function formatYer(amount: number): string {
  return `${new Intl.NumberFormat('en-US').format(Math.round(amount))} ر.ي`;
}

/** تنسيق طاقة بالكيلوواط ساعة: 3.43 ك.و.س */
export function formatKwh(value: number): string {
  return `${value.toFixed(2)} ك.و.س`;
}

/** تنسيق قدرة بالكيلوواط: 0.64 ك.و */
export function formatKw(value: number): string {
  return `${value.toFixed(2)} ك.و`;
}

/** تنسيق عدد بلا كسور زائدة. */
export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}
