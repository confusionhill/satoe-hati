/**
 * Pure, framework-free nutrition & ideal body weight calculator.
 * Fixes common issues in resold wellness calculator templates:
 * - No fabricated "usia sel" or "visceral fat" estimates derived from BMI alone.
 * - Macros and added-sugar limits derive from the user's ACTUAL target calories & activity factor.
 * - Defaults to WHO Asia-Pacific BMI cutoffs (more appropriate for Indonesian adults),
 *   with an option to compare WHO Global cutoffs.
 * - Safe minimum calorie floor (1,200 kcal women / 1,500 kcal men).
 * - Proper <18 minor guardrail (no weight-loss deficit targets shown).
 */

export type Sex = 'female' | 'male';
export type BmiStandard = 'asia' | 'global';
export type Goal = 'lose' | 'maintain' | 'gain';

export interface CalculatorInput {
  name?: string;
  age: number;
  sex: Sex;
  heightCm: number;
  weightKg: number;
  activityIndex: number; // 0..4
  goal: Goal;
  standard: BmiStandard;
}

export interface ActivityOption {
  label: string;
  detail: string;
  factor: number;
}

export const ACTIVITY_OPTIONS: ActivityOption[] = [
  { label: 'Jarang olahraga', detail: 'Aktivitas ringan harian / kerja duduk', factor: 1.2 },
  { label: '1–2 kali seminggu', detail: 'Jalan santai atau olahraga ringan', factor: 1.375 },
  { label: '3–4 kali seminggu', detail: 'Olahraga rutin intensitas sedang', factor: 1.55 },
  { label: '5–7 kali seminggu', detail: 'Sangat aktif hampir setiap hari', factor: 1.725 },
  { label: '2 kali sehari (atlet)', detail: 'Latihan berat atau pekerjaan fisik berat', factor: 1.9 },
];

export type BmiCategoryKey = 'under' | 'normal' | 'over' | 'obese';

export interface CalculatorResult {
  isMinor: boolean;
  standard: BmiStandard;
  standardLabel: string;
  bmi: number;
  bmiCategory: string;
  bmiKey: BmiCategoryKey;
  bmiBounds: {
    normalMin: number;
    normalMax: number;
    overMax: number;
    scaleMin: number;
    scaleMax: number;
  };
  idealMinKg: number;
  idealMaxKg: number;
  direction: 'turun' | 'jaga' | 'naik';
  diffKg: number;
  bmr: number;
  tdee: number;
  targetCalories: number;
  calorieNote: string;
  wasFloored: boolean;
  macros: {
    proteinG: number;
    fatG: number;
    carbsG: number;
    fiberG: number;
    waterMinL: number;
    waterMaxL: number;
    sugarIdealMaxG: number;
    sugarUpperMaxG: number;
  };
  guidance: string;
}

export function roundTo(value: number, decimals = 1): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function roundToNearest50(value: number): number {
  return Math.round(value / 50) * 50;
}

export function validateInput(input: Partial<CalculatorInput>): string | null {
  if (input.age === undefined || Number.isNaN(input.age) || input.age < 10 || input.age > 100) {
    return 'Isi usia antara 10 sampai 100 tahun.';
  }
  if (input.sex !== 'female' && input.sex !== 'male') {
    return 'Pilih jenis kelamin terlebih dahulu.';
  }
  if (
    input.heightCm === undefined ||
    Number.isNaN(input.heightCm) ||
    input.heightCm < 110 ||
    input.heightCm > 230
  ) {
    return 'Isi tinggi badan antara 110 sampai 230 cm.';
  }
  if (
    input.weightKg === undefined ||
    Number.isNaN(input.weightKg) ||
    input.weightKg < 20 ||
    input.weightKg > 300
  ) {
    return 'Isi berat badan antara 20 sampai 300 kg.';
  }
  if (
    input.activityIndex === undefined ||
    Number.isNaN(input.activityIndex) ||
    input.activityIndex < 0 ||
    input.activityIndex >= ACTIVITY_OPTIONS.length
  ) {
    return 'Pilih frekuensi aktivitas harian kamu.';
  }
  return null;
}

export function calculateNutrition(input: CalculatorInput): CalculatorResult {
  const heightM = input.heightCm / 100;
  const bmi = roundTo(input.weightKg / (heightM * heightM), 1);
  const isMinor = input.age < 18;

  const isAsia = input.standard === 'asia';
  const normalMin = 18.5;
  const normalMax = isAsia ? 22.9 : 24.9;
  const overMax = isAsia ? 24.9 : 29.9;
  const standardLabel = isAsia ? 'WHO Asia-Pasifik' : 'WHO Global';

  let bmiCategory = 'Perlu pendampingan dokter';
  let bmiKey: BmiCategoryKey = 'normal';

  if (isMinor) {
    bmiCategory = 'Usia remaja (<18 th)';
    bmiKey = 'normal';
  } else if (bmi < normalMin) {
    bmiCategory = 'Di bawah ideal';
    bmiKey = 'under';
  } else if (bmi <= normalMax) {
    bmiCategory = 'Ideal / Normal';
    bmiKey = 'normal';
  } else if (bmi <= overMax) {
    bmiCategory = 'Sedikit berlebih';
    bmiKey = 'over';
  } else {
    bmiCategory = 'Obesitas';
    bmiKey = 'obese';
  }

  // Healthy weight range derived directly from healthy BMI range * height^2
  const idealMinKg = Math.round(normalMin * heightM * heightM);
  const idealMaxKg = Math.round(normalMax * heightM * heightM);

  let direction: 'turun' | 'jaga' | 'naik' = 'jaga';
  let diffKg = 0;
  if (input.weightKg > idealMaxKg) {
    direction = 'turun';
    diffKg = roundTo(input.weightKg - idealMaxKg, 1);
  } else if (input.weightKg < idealMinKg) {
    direction = 'naik';
    diffKg = roundTo(idealMinKg - input.weightKg, 1);
  }

  // Mifflin-St Jeor BMR
  const bmr = Math.round(
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + (input.sex === 'male' ? 5 : -161)
  );
  const activity = ACTIVITY_OPTIONS[input.activityIndex] ?? ACTIVITY_OPTIONS[0];
  const tdee = roundToNearest50(bmr * activity.factor);

  // Safe minimum calorie floor for adults
  const minFloor = input.sex === 'male' ? 1500 : 1200;
  let targetCalories = tdee;
  let wasFloored = false;
  let calorieNote = 'Untuk menjaga berat badan saat ini';

  if (!isMinor) {
    if (input.goal === 'lose') {
      const raw = tdee - 400;
      if (raw < minFloor) {
        targetCalories = minFloor;
        wasFloored = true;
        calorieNote = `Batas aman minimum harian (${minFloor.toLocaleString('id-ID')} kkal) agar tubuh tetap bertenaga`;
      } else {
        targetCalories = roundToNearest50(raw);
        calorieNote = 'Defisit ringan (~400 kkal) untuk turun bertahap 0,3–0,5 kg/minggu';
      }
    } else if (input.goal === 'gain') {
      targetCalories = roundToNearest50(tdee + 350);
      calorieNote = 'Surplus bertahap (+350 kkal) fokus nutrisi dan massa otot';
    }
  } else {
    calorieNote = 'Untuk usia di bawah 18 tahun, tidak ditampilkan target defisit kalori';
  }

  // Macro breakdown derived from ACTUAL targetCalories
  const proteinPerKg = input.goal === 'lose' ? 1.4 : input.goal === 'gain' ? 1.5 : 1.2;
  const maxProteinCalories = targetCalories * 0.35;
  const proteinG = Math.round(
    Math.min(input.weightKg * proteinPerKg, maxProteinCalories / 4)
  );
  const fatCalories = targetCalories * 0.25;
  const fatG = Math.round(fatCalories / 9);
  const carbCalories = Math.max(0, targetCalories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(carbCalories / 4);
  const fiberG = Math.round((targetCalories / 1000) * 14);

  // Hydration: 30-35 ml / kg (appropriate for tropical Riau climate)
  const waterMinL = roundTo(input.weightKg * 0.03, 1);
  const waterMaxL = roundTo(input.weightKg * 0.035, 1);

  // WHO added sugar guideline: <10% of energy (ideal <5%)
  const sugarIdealMaxG = Math.round((targetCalories * 0.05) / 4);
  const sugarUpperMaxG = Math.round((targetCalories * 0.1) / 4);

  let guidance: string;
  if (isMinor) {
    guidance =
      'Untuk usia di bawah 18 tahun, tubuh masih dalam masa tumbuh kembang. Sebaiknya diskusi bersama orang tua atau tenaga kesehatan sebelum mengubah pola makan.';
  } else if (direction === 'turun') {
    guidance =
      diffKg <= 8
        ? 'Berat badan kamu sedikit di atas rentang ideal. Mulai dari kebiasaan sederhana: cukup protein, air putih, dan kurangi camilan manis.'
        : 'Berat badan cukup jauh di atas rentang ideal. Fokus pada langkah bertahap dan konsisten (sekitar 0,5–1 kg/minggu) supaya nyaman dijalani jangka panjang.';
  } else if (direction === 'naik') {
    guidance =
      'Berat badan kamu berada di bawah rentang ideal. Fokus ke asupan nutrisi padat gizi, protein cukup, dan pola makan teratur.';
  } else {
    guidance =
      'Berat badan kamu sudah berada di rentang ideal. Pertahankan kebiasaan makan seimbang, hidrasi cukup, dan istirahat yang baik.';
  }

  return {
    isMinor,
    standard: input.standard,
    standardLabel,
    bmi,
    bmiCategory,
    bmiKey,
    bmiBounds: {
      normalMin,
      normalMax,
      overMax,
      scaleMin: 15,
      scaleMax: 35,
    },
    idealMinKg,
    idealMaxKg,
    direction,
    diffKg,
    bmr,
    tdee,
    targetCalories,
    calorieNote,
    wasFloored,
    macros: {
      proteinG,
      fatG,
      carbsG,
      fiberG,
      waterMinL,
      waterMaxL,
      sugarIdealMaxG,
      sugarUpperMaxG,
    },
    guidance,
  };
}

export function formatSummaryText(
  input: CalculatorInput,
  result: CalculatorResult,
  coachName: string
): string {
  const num = (v: number, d = 0) =>
    v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
  const lines = [
    `Halo ${coachName}, saya baru mencoba Cek Berat Badan Ideal di website Satoe Hati:`,
    '',
    ...(input.name?.trim() ? [`Nama: ${input.name.trim()}`] : []),
    `Usia: ${input.age} th (${input.sex === 'male' ? 'Laki-laki' : 'Perempuan'})`,
    `Tinggi / Berat: ${num(input.heightCm, 1)} cm / ${num(input.weightKg, 1)} kg`,
    `Rentang BB Ideal (${result.standardLabel}): ${result.idealMinKg}–${result.idealMaxKg} kg`,
  ];

  if (!result.isMinor) {
    lines.push(
      `BMI: ${num(result.bmi, 1)} (${result.bmiCategory})`,
      `Kebutuhan Kalori Harian (TDEE): ${num(result.tdee)} kkal`,
      `Target Kalori: ${num(result.targetCalories)} kkal/hari`,
      `Estimasi Air: ${num(result.macros.waterMinL, 1)}–${num(result.macros.waterMaxL, 1)} liter/hari`
    );
  }

  lines.push('', 'Saya mau tanya-tanya rekomendasi pola makan / Tantangan 15 Hari ya.');
  return lines.join('\n');
}
