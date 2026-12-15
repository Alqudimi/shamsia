import { describe, expect, it } from 'vitest';
import { annualAvgPeakSunHours, calculateSystemDesign, designMonthOf } from './sizing';
import { SizingInputSchema } from './schemas';
import type { SizingInput } from './schemas';

/** مدخل مرجعي حتمي: 4 لمبات، ثلاجة، مروحتان، تلفاز، راوتر، لابتوب — في صنعاء. */
const FIXTURE_INPUT: SizingInput = {
  city: 'SANAA',
  appliances: [
    { applianceId: 'bulb-led', count: 4, hoursPerDay: 5 },
    { applianceId: 'fridge', count: 1, hoursPerDay: 8 },
    { applianceId: 'fan-ceiling', count: 2, hoursPerDay: 6 },
    { applianceId: 'tv-led', count: 1, hoursPerDay: 5 },
    { applianceId: 'wifi-router', count: 1, hoursPerDay: 24 },
    { applianceId: 'laptop', count: 1, hoursPerDay: 6 },
  ],
  autonomyDays: 1,
  panelWatt: 550,
  batteryType: 'LITHIUM',
};

describe('محرك التصميم الشمسي', () => {
  it('يعرف شهر التصميم كأسوأ شهر في السنة', () => {
    const design = designMonthOf([6.2, 6.6, 7.0, 7.2, 7.3, 7.4, 7.2, 7.1, 7.0, 6.6, 6.1, 5.9]);
    expect(design.index).toBe(11);
    expect(design.code).toBe('DEC');
    expect(design.peakSunHours).toBe(5.9);
  });

  it('يحسب المتوسط السنوي لساعات الذروة', () => {
    const avg = annualAvgPeakSunHours([6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0, 6.0]);
    expect(avg).toBe(6);
  });

  it('يحسب تصميمًا كاملًا بأرقام حتمية للمدخل المرجعي', () => {
    const design = calculateSystemDesign('SANAA', FIXTURE_INPUT);

    // الطاقة اليومية = (40×5 + 150×8 + 150×6 + 100×5 + 10×24 + 65×6) ÷ 1000 = 3.43
    expect(design.dailyEnergyKwh).toBe(3.43);
    // حمل الذروة = (40 + 150 + 150 + 100 + 10 + 65) ÷ 1000 = 0.515
    expect(design.peakLoadKw).toBe(0.52);
    // الألواح = 3.43 ÷ (5.9 × 0.75) = 0.775 ك.و → لوحان × 550 واط
    expect(design.panelCount).toBe(2);
    expect(design.panelArrayKw).toBe(1.1);
    // البطارية = 1 × 3.43 ÷ 0.9 = 3.81 ك.و.س
    expect(design.batteryKwh).toBe(3.81);
    // العاكس = 0.515 × 1.25 = 0.64 ك.و
    expect(design.inverterKw).toBe(0.64);
    // الاستقلالية = 3.8111 × 0.9 ÷ 0.515 ≈ 6.7 ساعة
    expect(design.autonomyHours).toBe(6.7);
  });

  it('يحسب التكلفة من الأسعار المرجعية مع تركيب 15%', () => {
    const design = calculateSystemDesign('SANAA', FIXTURE_INPUT);
    expect(design.cost.panelsYer).toBe(990_000); // 2 × 550 × 900
    expect(design.cost.batteryYer).toBe(457_200); // البطارية المعروضة 3.81 × 120,000
    expect(design.cost.inverterYer).toBe(57_600); // العاكس المعروض 0.64 × 90,000
    expect(design.cost.installationYer).toBe(225_720); // 15% من المجموع الفرعي
    expect(design.cost.totalYer).toBe(1_730_520);
  });

  it('يحسب وفر الديزل السنوي من كلفة كيلوواط المدينة', () => {
    const design = calculateSystemDesign('SANAA', FIXTURE_INPUT);
    expect(design.dieselSavingsYerYear).toBe(400_624); // 3.43 × 365 × 320
  });

  it('يولد 12 قيمة توليد شهري من الألواح الفعلية', () => {
    const design = calculateSystemDesign('SANAA', FIXTURE_INPUT);
    expect(design.monthlyGenerationKwh).toHaveLength(12);
    // يناير: 1.1 × 6.2 × 30.4 × 0.75 ≈ 155.5
    expect(design.monthlyGenerationKwh[0]).toBe(155.5);
    // ديسمبر (أضعف شهر): 1.1 × 5.9 × 30.4 × 0.75 ≈ 148.0
    expect(design.monthlyGenerationKwh[11]).toBe(148);
  });

  it('بطارية AGM بعمق تفريغ أقل تنتج سعة أكبر لنفس الحمل', () => {
    const agm = calculateSystemDesign('SANAA', { ...FIXTURE_INPUT, batteryType: 'AGM' });
    // 3.43 ÷ 0.5 = 6.86
    expect(agm.batteryKwh).toBe(6.86);
    expect(agm.batteryType).toBe('AGM');
  });

  it('صفر أيام استقلالية يعني بلا بطارية وبلا وفر استقلالية', () => {
    const design = calculateSystemDesign('SANAA', { ...FIXTURE_INPUT, autonomyDays: 0 });
    expect(design.batteryKwh).toBe(0);
    expect(design.autonomyHours).toBe(0);
    expect(design.cost.batteryYer).toBe(0);
  });

  it('مدينة ذات إشعاع أعلى تحتاج ألواحًا أقل', () => {
    const seiyun = calculateSystemDesign('SEIYUN', FIXTURE_INPUT);
    expect(seiyun.designPeakSunHours).toBe(6.0);
    expect(seiyun.panelCount).toBeLessThanOrEqual(2);
  });

  it('يتحقق من صحة المدخل عبر مخطط Zod: يرفض جهازًا من خارج الكتالوج', () => {
    const parsed = SizingInputSchema.safeParse({
      city: 'SANAA',
      appliances: [{ applianceId: 'jet-engine', count: 1, hoursPerDay: 5 }],
    });
    expect(parsed.success).toBe(false);
  });

  it('يتحقق من صحة المدخل عبر مخطط Zod: يطبق القيم الافتراضية', () => {
    const parsed = SizingInputSchema.parse({
      city: 'ADEN',
      appliances: [{ applianceId: 'bulb-led', count: 2, hoursPerDay: 5 }],
    });
    expect(parsed.autonomyDays).toBe(1);
    expect(parsed.panelWatt).toBe(550);
    expect(parsed.batteryType).toBe('LITHIUM');
  });

  it('يرفض قدرة لوح من خارج الخيارات', () => {
    const parsed = SizingInputSchema.safeParse({
      city: 'ADEN',
      appliances: [{ applianceId: 'bulb-led', count: 2, hoursPerDay: 5 }],
      panelWatt: 777,
    });
    expect(parsed.success).toBe(false);
  });
});
