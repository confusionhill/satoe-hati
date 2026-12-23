import { useState, useRef } from 'react';
import {
  ACTIVITY_OPTIONS,
  calculateNutrition,
  formatSummaryText,
  validateInput,
  type BmiStandard,
  type CalculatorInput,
  type CalculatorResult,
  type Goal,
  type Sex,
} from '../lib/nutrition';

interface Props {
  coachName: string;
  waNumber: string;
  clubMapsUrl: string;
  clubHours: string;
  biaPhoto: string | null;
}

const fmt = (val: number, decimals = 0) =>
  val.toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const CATEGORY_STYLE = {
  under: 'bg-[#E8F1FA] text-[#285E8E]',
  normal: 'bg-[#E3EFE7] text-[#246A47]',
  over: 'bg-[#FBF0DC] text-[#9A6316]',
  obese: 'bg-[#F9E8E4] text-[#9F3D29]',
} as const;

export default function IdealWeightCalculator({
  coachName,
  waNumber,
  clubMapsUrl,
  clubHours,
  biaPhoto,
}: Props) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<Sex | ''>('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [activityIndex, setActivityIndex] = useState<string>('0');
  const [goal, setGoal] = useState<Goal>('lose');
  const [standard, setStandard] = useState<BmiStandard>('asia');
  const [viewMode, setViewMode] = useState<'summary' | 'detail'>('summary');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [snapshot, setSnapshot] = useState<{ input: CalculatorInput; result: CalculatorResult } | null>(
    null
  );
  const resultRef = useRef<HTMLDivElement>(null);

  function computeWithStandard(nextStandard: BmiStandard, scroll = false) {
    const draft: Partial<CalculatorInput> = {
      name,
      age: parseInt(age, 10),
      sex: sex === 'female' || sex === 'male' ? sex : undefined,
      heightCm: parseFloat(heightCm.replace(',', '.')),
      weightKg: parseFloat(weightKg.replace(',', '.')),
      activityIndex: parseInt(activityIndex, 10),
      goal,
      standard: nextStandard,
    };

    const validationError = validateInput(draft);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    const valid = draft as CalculatorInput;
    const result = calculateNutrition(valid);
    setSnapshot({ input: valid, result });

    if (scroll) {
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    computeWithStandard(standard, true);
  }

  function handleStandardToggle(next: BmiStandard) {
    setStandard(next);
    if (snapshot) {
      computeWithStandard(next, false);
    }
  }

  async function handleCopy() {
    if (!snapshot) return;
    const text = formatSummaryText(snapshot.input, snapshot.result, coachName);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const bmiMarkerPct = snapshot
    ? Math.max(
        0,
        Math.min(
          100,
          ((snapshot.result.bmi - snapshot.result.bmiBounds.scaleMin) /
            (snapshot.result.bmiBounds.scaleMax - snapshot.result.bmiBounds.scaleMin)) *
            100
        )
      )
    : 0;

  const summaryText = snapshot
    ? formatSummaryText(snapshot.input, snapshot.result, coachName)
    : '';
  const waHref = snapshot
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(summaryText)}`
    : '#';

  const scaleStop = (bmi: number) => `${((bmi - 15) / 20) * 100}%`;

  return (
    <div className="space-y-6">
      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-3xl bg-surface p-5 shadow-[0_1px_3px_rgba(38,35,31,0.05)] sm:p-6"
      >
        <div className="space-y-1.5">
          <label htmlFor="calc-name" className="block text-[13.5px] font-semibold text-ink">
            Nama panggilan <span className="font-normal text-muted">(opsional)</span>
          </label>
          <input
            id="calc-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mis. Bunda Sari"
            autoComplete="off"
            className="min-h-[48px] w-full rounded-2xl border border-border-soft bg-cream px-4 text-[15px] text-ink placeholder:text-muted/65 transition focus:border-leaf focus:bg-surface focus:outline-none focus:ring-2 focus:ring-leaf/15"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="calc-age" className="block text-[13.5px] font-semibold text-ink">
              Usia (tahun)
            </label>
            <input
              id="calc-age"
              type="number"
              inputMode="numeric"
              min={10}
              max={100}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="32"
              className="min-h-[48px] w-full rounded-2xl border border-border-soft bg-cream px-4 text-[15px] tabular-nums text-ink placeholder:text-muted/65 transition focus:border-leaf focus:bg-surface focus:outline-none focus:ring-2 focus:ring-leaf/15"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-[13.5px] font-semibold text-ink">Jenis kelamin</span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'female', label: 'Wanita' },
                  { value: 'male', label: 'Pria' },
                ] as const
              ).map((opt) => {
                const active = sex === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSex(opt.value)}
                    aria-pressed={active}
                    className={`min-h-[48px] rounded-2xl border px-2 text-[14px] font-semibold transition cursor-pointer ${
                      active
                        ? 'border-leaf bg-leaf text-white'
                        : 'border-border-soft bg-cream text-body hover:bg-leaf-tint'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="calc-height" className="block text-[13.5px] font-semibold text-ink">
              Tinggi badan (cm)
            </label>
            <input
              id="calc-height"
              type="number"
              inputMode="decimal"
              step="0.5"
              min={110}
              max={230}
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="158"
              className="min-h-[48px] w-full rounded-2xl border border-border-soft bg-cream px-4 text-[15px] tabular-nums text-ink placeholder:text-muted/65 transition focus:border-leaf focus:bg-surface focus:outline-none focus:ring-2 focus:ring-leaf/15"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-weight" className="block text-[13.5px] font-semibold text-ink">
              Berat badan (kg)
            </label>
            <input
              id="calc-weight"
              type="number"
              inputMode="decimal"
              step="0.1"
              min={20}
              max={300}
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="64"
              className="min-h-[48px] w-full rounded-2xl border border-border-soft bg-cream px-4 text-[15px] tabular-nums text-ink placeholder:text-muted/65 transition focus:border-leaf focus:bg-surface focus:outline-none focus:ring-2 focus:ring-leaf/15"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="calc-activity" className="block text-[13.5px] font-semibold text-ink">
            Aktivitas / olahraga seminggu
          </label>
          <div className="relative">
            <select
              id="calc-activity"
              value={activityIndex}
              onChange={(e) => setActivityIndex(e.target.value)}
              className="min-h-[48px] w-full appearance-none rounded-2xl border border-border-soft bg-cream pl-4 pr-11 text-[14.5px] text-ink transition focus:border-leaf focus:bg-surface focus:outline-none focus:ring-2 focus:ring-leaf/15 cursor-pointer"
            >
              {ACTIVITY_OPTIONS.map((opt, idx) => (
                <option key={opt.label} value={idx}>
                  {opt.label} — {opt.detail}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-[13.5px] font-semibold text-ink">Tujuan saat ini</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { value: 'lose', label: 'Turun BB' },
                { value: 'maintain', label: 'Jaga BB' },
                { value: 'gain', label: 'Naik BB' },
              ] as const
            ).map((opt) => {
              const active = goal === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setGoal(opt.value)}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-2xl border px-2 text-[13.5px] font-semibold transition cursor-pointer ${
                    active
                      ? 'border-leaf bg-leaf-soft text-leaf'
                      : 'border-border-soft bg-cream text-body hover:bg-leaf-tint'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-2xl bg-[#F9E8E4] px-4 py-2.5 text-[13.5px] font-medium text-[#9F3D29]">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="min-h-[52px] w-full rounded-2xl bg-leaf px-5 text-[15px] font-semibold text-white transition hover:bg-leaf-hover cursor-pointer"
        >
          Lihat Hasil Perkiraan
        </button>
      </form>

      {/* Results */}
      {snapshot && (
        <div ref={resultRef} aria-live="polite" className="space-y-4 scroll-mt-4">
          {/* Main Result Card */}
          <div className="space-y-5 rounded-3xl bg-surface p-5 shadow-[0_1px_3px_rgba(38,35,31,0.05)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[12.5px] font-medium text-muted">
                  {snapshot.input.name?.trim()
                    ? `Hasil untuk ${snapshot.input.name.trim()}`
                    : 'Hasil kamu'}
                </p>
                <p className="mt-0.5 text-[13px] text-muted tabular-nums">
                  {snapshot.input.age} th · {snapshot.input.sex === 'male' ? 'Pria' : 'Wanita'} ·{' '}
                  {fmt(snapshot.input.heightCm, 1)} cm · {fmt(snapshot.input.weightKg, 1)} kg
                </p>
              </div>
              {/* WHO Standard Switch */}
              <div className="inline-flex rounded-full bg-cream p-1 text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => handleStandardToggle('asia')}
                  className={`rounded-full px-3 py-1 transition cursor-pointer ${
                    standard === 'asia' ? 'bg-surface text-leaf shadow-sm' : 'text-muted'
                  }`}
                >
                  Asia-Pasifik
                </button>
                <button
                  type="button"
                  onClick={() => handleStandardToggle('global')}
                  className={`rounded-full px-3 py-1 transition cursor-pointer ${
                    standard === 'global' ? 'bg-surface text-leaf shadow-sm' : 'text-muted'
                  }`}
                >
                  WHO Global
                </button>
              </div>
            </div>

            {/* Ideal Weight Headline */}
            <div className="rounded-2xl bg-leaf-tint p-4">
              <p className="text-[12.5px] font-medium text-leaf">
                Rentang berat badan ideal ({snapshot.result.standardLabel})
              </p>
              <p className="mt-1 text-[32px] font-bold leading-tight tracking-tight text-ink tabular-nums">
                {snapshot.result.idealMinKg} – {snapshot.result.idealMaxKg} kg
              </p>
              {!snapshot.result.isMinor && (
                <p className="mt-1 text-[13.5px] text-body">
                  {snapshot.result.direction === 'jaga'
                    ? 'Saat ini berat badan kamu sudah di dalam rentang ideal.'
                    : `Perlu ${snapshot.result.direction} sekitar ${fmt(snapshot.result.diffKg, 1)} kg menuju rentang ideal.`}
                </p>
              )}
            </div>

            {/* BMI Section */}
            {!snapshot.result.isMinor && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[13px] font-medium text-muted">BMI</span>
                    <span className="text-[26px] font-bold leading-none text-ink tabular-nums">
                      {fmt(snapshot.result.bmi, 1)}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[12.5px] font-semibold ${CATEGORY_STYLE[snapshot.result.bmiKey]}`}
                  >
                    {snapshot.result.bmiCategory}
                  </span>
                </div>

                {/* Accurate Gradient Scale Bar */}
                <div>
                  <div
                    className="relative h-3 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, #7AB3D9 0% ${scaleStop(18.5)}, #4FA879 ${scaleStop(18.5)} ${scaleStop(snapshot.result.bmiBounds.normalMax)}, #E8B858 ${scaleStop(snapshot.result.bmiBounds.normalMax)} ${scaleStop(snapshot.result.bmiBounds.overMax)}, #DC7159 ${scaleStop(snapshot.result.bmiBounds.overMax)} 100%)`,
                    }}
                  >
                    <div
                      className="absolute -top-1.5 h-6 w-1.5 -translate-x-1/2 rounded-full bg-ink ring-2 ring-surface"
                      style={{ left: `${bmiMarkerPct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-[11.5px] text-muted tabular-nums">
                    <span>&lt;18,5</span>
                    <span>Normal ({fmt(snapshot.result.bmiBounds.normalMax, 1)})</span>
                    <span>Berlebih ({fmt(snapshot.result.bmiBounds.overMax, 1)})</span>
                    <span>Obesitas</span>
                  </div>
                </div>
              </div>
            )}

            <p className="text-[14px] leading-relaxed text-body">{snapshot.result.guidance}</p>

            {/* View Toggle */}
            {!snapshot.result.isMinor && (
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('summary')}
                  className={`min-h-[40px] rounded-xl text-[13.5px] font-semibold transition cursor-pointer ${
                    viewMode === 'summary' ? 'bg-surface text-ink shadow-sm' : 'text-muted'
                  }`}
                >
                  Ringkasan
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('detail')}
                  className={`min-h-[40px] rounded-xl text-[13.5px] font-semibold transition cursor-pointer ${
                    viewMode === 'detail' ? 'bg-surface text-ink shadow-sm' : 'text-muted'
                  }`}
                >
                  Detail Kalori &amp; Makro
                </button>
              </div>
            )}

            {/* Quick Summary Metrics */}
            {!snapshot.result.isMinor && viewMode === 'summary' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-cream p-3.5">
                  <p className="text-[12px] text-muted">Target kalori harian</p>
                  <p className="mt-0.5 text-[20px] font-bold text-ink tabular-nums">
                    {fmt(snapshot.result.targetCalories)} kkal
                  </p>
                </div>
                <div className="rounded-2xl bg-cream p-3.5">
                  <p className="text-[12px] text-muted">Kebutuhan air</p>
                  <p className="mt-0.5 text-[20px] font-bold text-ink tabular-nums">
                    {fmt(snapshot.result.macros.waterMinL, 1)}–{fmt(snapshot.result.macros.waterMaxL, 1)} L
                  </p>
                </div>
              </div>
            )}

            {/* Full Detail Calories & Macros */}
            {!snapshot.result.isMinor && viewMode === 'detail' && (
              <div className="space-y-4">
                <div className="space-y-2 rounded-2xl bg-cream p-4">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="text-muted">BMR (energi istirahat)</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {fmt(snapshot.result.bmr)} kkal
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="text-muted">TDEE (menjaga BB)</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {fmt(snapshot.result.tdee)} kkal
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border-soft pt-2 text-[14px]">
                    <span className="font-semibold text-leaf">Target harian</span>
                    <span className="font-bold text-leaf tabular-nums">
                      {fmt(snapshot.result.targetCalories)} kkal
                    </span>
                  </div>
                  <p className="text-[12px] leading-relaxed text-muted">
                    {snapshot.result.calorieNote}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <MetricTile label="Protein" value={`${fmt(snapshot.result.macros.proteinG)} g`} note="bantu kenyang & jaga otot" />
                  <MetricTile label="Karbohidrat" value={`${fmt(snapshot.result.macros.carbsG)} g`} note="sumber energi utama" />
                  <MetricTile label="Lemak sehat" value={`${fmt(snapshot.result.macros.fatG)} g`} note="±25% dari target kalori" />
                  <MetricTile label="Serat" value={`${fmt(snapshot.result.macros.fiberG)} g`} note="sayur, buah & biji-bijian" />
                  <MetricTile
                    label="Air / hidrasi"
                    value={`${fmt(snapshot.result.macros.waterMinL, 1)}–${fmt(snapshot.result.macros.waterMaxL, 1)} L`}
                    note="cocok iklim hangat Riau"
                  />
                  <MetricTile
                    label="Batas gula tambahan"
                    value={`< ${fmt(snapshot.result.macros.sugarUpperMaxG)} g`}
                    note={`ideal < ${fmt(snapshot.result.macros.sugarIdealMaxG)} g (WHO)`}
                  />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2.5 pt-1">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-leaf px-4 text-[14.5px] font-semibold text-white transition hover:bg-leaf-hover"
              >
                Kirim Hasil ke WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[46px] w-full rounded-2xl border border-border-soft bg-cream px-4 text-[14px] font-semibold text-ink transition hover:bg-leaf-tint cursor-pointer"
              >
                {copied ? 'Ringkasan tersalin!' : 'Salin Ringkasan'}
              </button>
            </div>
          </div>

          {/* Honest BIA Note (Replaces fake visceral fat / usia sel estimates!) */}
          <div className="rounded-3xl bg-peach-tint p-5 space-y-3">
            {biaPhoto && (
              <img
                src={biaPhoto}
                alt="Timbangan komposisi tubuh BIA di Satoe Hati Community Duri"
                className="h-40 w-full rounded-2xl object-cover"
              />
            )}
            <div className="space-y-1.5">
              <h3 className="text-[15.5px] font-semibold text-ink">
                Kenapa tidak ada angka lemak tubuh &amp; usia sel di sini?
              </h3>
              <p className="text-[13.5px] leading-relaxed text-body">
                Kalkulator online tidak bisa menebak persen lemak tubuh, massa otot, atau lemak perut
                (visceral fat) secara akurat hanya dari tinggi dan berat badan. Kalau kamu berdomisili
                di <strong>Duri, Riau</strong>, kamu bisa mampir untuk cek komposisi tubuh langsung
                menggunakan timbangan BIA di Satoe Hati Community.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12.5px]">
              <span className="text-muted">{clubHours}</span>
              <a
                href={clubMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#A6512F] hover:underline"
              >
                Lihat lokasi di Maps ↗
              </a>
            </div>
          </div>

          <p className="px-2 text-center text-[12px] leading-relaxed text-muted">
            Hasil ini perkiraan untuk edukasi berdasarkan rumus WHO &amp; Mifflin-St Jeor, bukan
            diagnosis medis. Jika sedang hamil, menyusui, atau punya kondisi kesehatan tertentu,
            konsultasikan ke dokter sebelum mengubah pola makan.
          </p>
        </div>
      )}
    </div>
  );
}

function MetricTile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-2xl bg-cream p-3.5">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="mt-0.5 text-[18px] font-bold text-ink tabular-nums">{value}</p>
      <p className="mt-0.5 text-[11.5px] text-muted">{note}</p>
    </div>
  );
}
