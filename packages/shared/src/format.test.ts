import { describe, expect, it } from 'vitest';
import { formatCount, formatKw, formatKwh, formatYer } from './format';

describe('أدوات التنسيق المشتركة', () => {
  it('ينسق مبلغ الريال بفواصل آلاف ووحدة عربية', () => {
    expect(formatYer(1_731_062)).toBe('1,731,062 ر.ي');
    expect(formatYer(999)).toBe('999 ر.ي');
  });

  it('يقرب المبالغ العشرية إلى أقرب ريال', () => {
    expect(formatYer(225_790.65)).toBe('225,791 ر.ي');
  });

  it('ينسق الطاقة والقدرة بمنزلتين', () => {
    expect(formatKwh(3.43)).toBe('3.43 ك.و.س');
    expect(formatKw(0.64375)).toBe('0.64 ك.و');
  });

  it('ينسق الأعداد بفواصل دون كسور', () => {
    expect(formatCount(12_345)).toBe('12,345');
  });
});
