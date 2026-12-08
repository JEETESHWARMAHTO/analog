import { useState } from 'react';
import {
  COUNTER_COMPARISON,
  DIGITAL_VS_ANALOG_COMPARISON,
  GENERATED_IMAGES,
  JOHNSON_TRUTH_TABLE,
  PresenterInfo,
  SLIDES,
} from '../data/presentationData';
import { CircuitSchematic } from './CircuitSchematic';
import { RingCounterSimulator } from './RingCounterSimulator';
import { StateTransitionDiagram } from './StateTransitionDiagram';
import { TimingDiagram } from './TimingDiagram';

interface SlideCanvasProps {
  slideNumber: number; // 1..11
  presenter: PresenterInfo;
  isPrintView?: boolean;
  onJumpToViva?: () => void;
}

function SlideFigure({
  src,
  alt,
  caption,
  dark = false,
  className = '',
}: {
  src: string;
  alt: string;
  caption?: string;
  dark?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl p-6 text-center ${
          dark ? 'bg-[#1F3052] text-slate-300' : 'bg-[#E6E0D4] text-[#13203A]'
        } ${className}`}
      >
        <span className="text-sm font-semibold">{alt}</span>
      </div>
    );
  }

  return (
    <figure
      className={`flex flex-col rounded-2xl overflow-hidden ${
        dark ? 'bg-[#1F3052]' : 'bg-[#E6E0D4]'
      } ${className}`}
    >
      <div className="flex-1 overflow-hidden">
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
      {caption && (
        <figcaption
          className={`px-4 py-2.5 text-xs font-medium ${
            dark ? 'text-slate-300' : 'text-[#334155]'
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function SlideCanvas({
  slideNumber,
  presenter,
  isPrintView = false,
  onJumpToViva,
}: SlideCanvasProps) {
  const slideMeta = SLIDES[slideNumber - 1] ?? SLIDES[0];
  // Strict editorial alternation matching reference PDF: odd slides = Midnight Navy, even slides = Warm Cream
  const isDark = slideNumber % 2 === 1;

  const memberNamesLine = presenter.members
    .map((m) => m.name.trim())
    .filter(Boolean)
    .join('  ·  ');

  return (
    <article
      className={`w-full max-w-[780px] mx-auto rounded-2xl overflow-hidden flex flex-col justify-between transition-colors ${
        isDark
          ? 'bg-[#13203A] text-white shadow-lg shadow-slate-900/15'
          : 'bg-[#F4EFE7] text-[#13203A] border border-[#DFD8CA] shadow-sm'
      } ${isPrintView ? 'print-slide-page shadow-none max-w-none rounded-none border-none' : 'min-h-[920px]'}`}
    >
      {/* Main Full-Bleed Vertical Slide Body */}
      <div className="flex-1 px-8 sm:px-12 py-9 sm:py-11 flex flex-col justify-between gap-7">
        {/* SLIDE 1: MIDNIGHT NAVY MINIMAL COVER (Ref PDF Page 1) */}
        {slideNumber === 1 && (
          <div className="flex-1 flex flex-col justify-between gap-8">
            {/* Top Quiet Meta Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-slate-400">
              <span>{presenter.institution}</span>
              <span className="font-mono tabular-nums">{presenter.date}</span>
            </div>

            {/* Center Editorial Hero Typography */}
            <div className="my-auto space-y-8 py-4">
              <div className="space-y-4">
                <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#43B8B2]">
                  Digital &amp; Analog Electronics
                </div>
                <h1 className="font-display text-5xl sm:text-7xl font-bold tracking-tight text-white leading-[1.05]">
                  Ring Counter
                </h1>
                <p className="text-xl sm:text-2xl font-normal text-slate-300 leading-snug max-w-xl">
                  A shift register that circulates a single 1
                </p>
              </div>

              {/* Subtle Visual Preview of the 4-Stage Ring */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                {(['FF0', 'FF1', 'FF2', 'FF3'] as const).map((ff, idx) => (
                  <div key={ff} className="flex items-center gap-2.5 sm:gap-3">
                    <div className="rounded-xl bg-[#F4A63B] px-4 sm:px-5 py-2.5 font-mono text-sm sm:text-base font-bold text-[#13203A]">
                      {ff}
                    </div>
                    {idx < 3 && (
                      <span className="text-lg font-bold text-[#43B8B2]" aria-hidden="true">
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Clean Elevated Navy Presented By Card */}
              <div className="rounded-2xl bg-[#1F3052] p-6 sm:p-7 space-y-4">
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F4A63B]">
                  Presented By
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {presenter.members.map((member, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="font-mono text-xs font-semibold text-[#43B8B2] tabular-nums">
                        0{idx + 1}
                      </div>
                      <div className="text-base sm:text-lg font-bold text-white leading-snug">
                        {member.name || `Member ${idx + 1}`}
                      </div>
                      {member.rollNumber.trim() && (
                        <div className="font-mono text-xs text-slate-300 tabular-nums">
                          {member.rollNumber}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Subtle Bottom Course Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs sm:text-sm text-slate-400">
              <span>{presenter.course}</span>
              <span className="font-mono tabular-nums text-slate-300">
                01 / {SLIDES.length}
              </span>
            </div>
          </div>
        )}

        {/* SLIDE 2: WARM CREAM INTRODUCTION (Ref PDF Page 2) */}
        {slideNumber === 2 && (
          <div className="flex-1 flex flex-col justify-between gap-8">
            <div className="space-y-7">
              <header className="space-y-2.5">
                <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#2F9E95]">
                  Introduction
                </div>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#13203A] leading-tight">
                  What is a ring counter?
                </h2>
              </header>

              <ul className="space-y-4 text-lg sm:text-[21px] font-medium text-[#1E293B] leading-relaxed">
                <li className="flex items-start gap-3.5">
                  <span className="mt-2.5 h-2 w-2 rounded-full bg-[#13203A] shrink-0" aria-hidden="true" />
                  <span>
                    A <strong className="font-bold text-[#13203A]">synchronous counter</strong> built from a shift register connected in a closed loop
                  </span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="mt-2.5 h-2 w-2 rounded-full bg-[#13203A] shrink-0" aria-hidden="true" />
                  <span>
                    The output of the last flip-flop (<span className="font-mono font-bold text-[#B86B11]">Qₙ₋₁</span>) feeds back directly to the first (<span className="font-mono font-bold text-[#B86B11]">D₀</span>)
                  </span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="mt-2.5 h-2 w-2 rounded-full bg-[#13203A] shrink-0" aria-hidden="true" />
                  <span>
                    Only <strong className="font-bold text-[#13203A]">one flip-flop holds a 1</strong> at a time (one-hot code — no external decoder needed)
                  </span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="mt-2.5 h-2 w-2 rounded-full bg-[#13203A] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-bold text-[#13203A]">N flip-flops give N states</strong>, making it a Mod-N counter
                  </span>
                </li>
              </ul>
            </div>

            {/* Warm Sand Summary Cards */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Feedback', value: 'D₀ = Qₙ₋₁' },
                  { label: 'Valid States', value: 'N' },
                  { label: 'Unused States', value: '2ᴺ − N' },
                  { label: 'Output Freq.', value: 'f_clk / N' },
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl bg-[#E6E0D4] p-4 space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#5A5347]">
                      {item.label}
                    </div>
                    <div className="font-mono text-lg sm:text-xl font-bold text-[#B86B11] tabular-nums">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#E6E0D4] p-5 space-y-1.5">
                  <div className="text-base font-bold text-[#B86B11]">
                    Straight Ring Counter
                  </div>
                  <p className="text-sm sm:text-base font-medium text-[#1E293B]">
                    Direct feedback (<span className="font-mono font-bold">Qₙ₋₁ → D₀</span>) producing <strong className="font-bold">N states</strong>.
                  </p>
                </div>
                <div className="rounded-2xl bg-[#E6E0D4] p-5 space-y-1.5">
                  <div className="text-base font-bold text-[#B86B11]">
                    Johnson (Twisted) Counter
                  </div>
                  <p className="text-sm sm:text-base font-medium text-[#1E293B]">
                    Inverted feedback (<span className="font-mono font-bold">Q̄ₙ₋₁ → D₀</span>) doubling to <strong className="font-bold">2N states</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 3: MIDNIGHT NAVY 4-BIT CIRCUIT + UNTOUCHED INTERACTIVE SCHEMATIC (Ref PDF Page 3) */}
        {slideNumber === 3 && (
          <div className="flex-1 flex flex-col gap-6">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#43B8B2]">
                Working
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                4-bit ring counter circuit
              </h2>
            </header>

            {/* Iconic Amber Flip-Flop Chain from Reference PDF Page 3 */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                {(['FF0', 'FF1', 'FF2', 'FF3'] as const).map((ff, idx) => (
                  <div key={ff} className="flex items-center gap-2 sm:gap-3 flex-1 min-w-[70px]">
                    <div className="flex-1 rounded-2xl bg-[#F4A63B] py-4 sm:py-5 text-center font-display text-lg sm:text-xl font-bold text-[#13203A] shadow-sm">
                      {ff}
                    </div>
                    {idx < 3 && (
                      <span className="text-xl font-bold text-[#43B8B2] shrink-0" aria-hidden="true">
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#1F3052] px-5 py-2 text-sm font-semibold text-slate-100">
                  <span className="text-[#43B8B2]" aria-hidden="true">↩</span>
                  <span>Q3 feeds back to D0</span>
                </div>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed flex-1 min-w-[260px]">
                  D flip-flops share one <strong className="text-white">CLK</strong>. An <strong className="text-white">ORI</strong> preset sets <span className="font-mono font-bold text-[#F4A63B]">FF0 = 1</span> and the rest = 0, and each clock edge shifts the 1 right.
                </p>
              </div>
            </div>

            {/* Untouched Interactive Circuit Schematic inside Clean Crisp White Frame */}
            <div className="rounded-2xl bg-white p-3 sm:p-4 text-[#0F172A]">
              <CircuitSchematic initialMode="straight" compact={isPrintView} />
            </div>
          </div>
        )}

        {/* SLIDE 4: WARM CREAM LIVE SIMULATOR (UNTOUCHED INTERACTIVE SIMULATOR) */}
        {slideNumber === 4 && (
          <div className="flex-1 flex flex-col gap-5">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#2F9E95]">
                Interactive Lab
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#13203A] leading-tight">
                Live ring counter simulator
              </h2>
              <p className="text-base font-medium text-[#334155] leading-relaxed">
                Step or run the clock to watch the single <strong className="font-bold text-[#13203A]">1</strong> circulate, switch between Straight and Johnson modes, or test <span className="font-mono font-bold text-[#B86B11]">0000</span> Lock-Out recovery.
              </p>
            </header>

            <RingCounterSimulator compact={isPrintView} vertical />
          </div>
        )}

        {/* SLIDE 5: MIDNIGHT NAVY STATE TABLE & TRANSITION DIAGRAM (UNTOUCHED INTERACTIVE COMPONENT) */}
        {slideNumber === 5 && (
          <div className="flex-1 flex flex-col gap-5">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#43B8B2]">
                Working
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                State table: the 1 moves round
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Each clock pulse shifts the <span className="font-mono font-bold text-[#F4A63B]">1</span> one column to the right. After <span className="font-mono font-bold text-white">4 pulses</span>, the sequence repeats identically. Click any row to inspect its state.
              </p>
            </header>

            <div className="rounded-2xl bg-white p-3 sm:p-4 text-[#0F172A]">
              <StateTransitionDiagram vertical />
            </div>
          </div>
        )}

        {/* SLIDE 6: WARM CREAM TIMING DIAGRAM (UNTOUCHED INTERACTIVE OSCILLOSCOPE) */}
        {slideNumber === 6 && (
          <div className="flex-1 flex flex-col gap-5">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#2F9E95]">
                Signal Timing
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#13203A] leading-tight">
                Timing waveforms &amp; frequency division
              </h2>
              <p className="text-base font-medium text-[#334155] leading-relaxed">
                Each output divides the clock by <span className="font-mono font-bold text-[#B86B11]">N</span> with period <span className="font-mono font-bold text-[#13203A]">T_out = N · T_clk</span> and phase lag <span className="font-mono font-bold text-[#13203A]">360° / N</span>.
              </p>
            </header>

            <TimingDiagram compact={isPrintView} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#E6E0D4] p-5 space-y-1.5">
                <div className="text-base font-bold text-[#B86B11]">
                  Straight Ring (25% Duty)
                </div>
                <p className="text-sm sm:text-base font-medium text-[#1E293B]">
                  Each pin stays <strong className="font-bold">HIGH for 1 clock cycle</strong> and LOW for 3 cycles (<span className="font-mono font-bold">f_clk / 4</span>).
                </p>
              </div>
              <div className="rounded-2xl bg-[#E6E0D4] p-5 space-y-1.5">
                <div className="text-base font-bold text-[#B86B11]">
                  Johnson Mode (50% Duty)
                </div>
                <p className="text-sm sm:text-base font-medium text-[#1E293B]">
                  Doubles period to <span className="font-mono font-bold">8 · T_clk</span> with a clean symmetric <strong className="font-bold">50% square wave</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 7: MIDNIGHT NAVY RING VS JOHNSON COUNTER (Ref PDF Page 5) */}
        {slideNumber === 7 && (
          <div className="flex-1 flex flex-col justify-between gap-6">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#43B8B2]">
                Comparison
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Ring vs Johnson counter
              </h2>
            </header>

            {/* Two Signature Elevated Navy Cards with Amber Titles (PDF Page 5) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#1F3052] p-6 space-y-3">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4A63B]">
                  Ring counter
                </h3>
                <p className="text-base sm:text-[17px] text-slate-200 leading-relaxed">
                  Feedback from <span className="font-mono font-bold text-white">Q</span> of the last flip-flop. <strong className="text-white">N flip-flops give N states</strong>. Output is one-hot: <span className="font-mono text-sm font-semibold text-[#43B8B2]">1000, 0100, 0010, 0001</span>.
                </p>
              </div>

              <div className="rounded-2xl bg-[#1F3052] p-6 space-y-3">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4A63B]">
                  Johnson counter
                </h3>
                <p className="text-base sm:text-[17px] text-slate-200 leading-relaxed">
                  Feedback from <span className="font-mono font-bold text-white">Q′ (inverted)</span> of the last flip-flop. <strong className="text-white">N flip-flops give 2N states</strong>. Also called a twisted ring counter.
                </p>
                <div className="font-mono text-xs text-[#43B8B2] leading-relaxed">
                  {JOHNSON_TRUTH_TABLE.map((r) => r.bits.join('')).join(' → ')}
                </div>
              </div>
            </div>

            {/* Clean Dark Comparison Table */}
            <div className="rounded-2xl bg-[#1F3052] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm sm:text-[15px]">
                  <thead>
                    <tr className="bg-[#0D172B] text-[#F4A63B] font-bold">
                      <th className="py-3.5 px-4">Parameter</th>
                      <th className="py-3.5 px-4">Straight Ring</th>
                      <th className="py-3.5 px-4">Johnson</th>
                      <th className="py-3.5 px-4">Binary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {COUNTER_COMPARISON.map((row) => (
                      <tr key={row.parameter}>
                        <td className="py-3 px-4 font-bold text-white">
                          {row.parameter}
                        </td>
                        <td className="py-3 px-4 font-mono text-sm font-semibold text-[#43B8B2] tabular-nums">
                          {row.straight}
                        </td>
                        <td className="py-3 px-4 font-mono text-sm font-semibold text-[#F4A63B] tabular-nums">
                          {row.johnson}
                        </td>
                        <td className="py-3 px-4 font-mono text-sm text-slate-300 tabular-nums">
                          {row.binary}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 8: WARM CREAM DIGITAL VS ANALOG RING OSCILLATOR (Ref PDF Page 4 Table Style) */}
        {slideNumber === 8 && (
          <div className="flex-1 flex flex-col justify-between gap-6">
            <header className="space-y-2.5">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#2F9E95]">
                Digital &amp; Analog Electronics
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#13203A] leading-tight">
                Digital Ring Counter vs. Analog Ring Oscillator
              </h2>
              <p className="text-base sm:text-[17px] font-medium text-[#1E293B] leading-relaxed">
                A <strong className="font-bold text-[#13203A]">Ring Counter</strong> is strictly digital (clocked flip-flops). Its analog counterpart is the <strong className="font-bold text-[#B86B11]">Analog Ring Oscillator</strong> — an odd number of inverters in a closed feedback loop that self-oscillates continuously.
              </p>
            </header>

            {/* Clean Matte Sand Ring Oscillator Diagram */}
            <div className="rounded-2xl bg-[#E6E0D4] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#B86B11]">
                  3-Stage Analog Ring Oscillator
                </span>
                <span className="font-mono text-xs sm:text-sm font-bold text-[#13203A]">
                  f = 1 / (2 · N · t_pd)
                </span>
              </div>

              <svg
                viewBox="0 0 340 135"
                className="w-full max-w-[460px] mx-auto h-auto select-none"
                role="img"
                aria-label="3-stage analog ring oscillator with three NOT inverter gates connected in a closed feedback loop"
              >
                <path
                  d="M 294 54 L 320 54 L 320 112 L 22 112 L 22 54 L 44 54"
                  fill="none"
                  stroke="#B86B11"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
                <text
                  x="170"
                  y="129"
                  textAnchor="middle"
                  className="font-mono text-[11px] font-bold"
                  fill="#13203A"
                >
                  Continuous Self-Oscillation Feedback Loop
                </text>

                <line x1="100" y1="54" x2="132" y2="54" stroke="#13203A" strokeWidth="2.2" />
                <line x1="188" y1="54" x2="220" y2="54" stroke="#13203A" strokeWidth="2.2" />
                <line x1="276" y1="54" x2="294" y2="54" stroke="#B86B11" strokeWidth="2.5" />

                {[44, 132, 220].map((x, i) => (
                  <g key={i}>
                    <polygon
                      points={`${x},32 ${x + 44},54 ${x},76`}
                      fill="#13203A"
                      stroke="#13203A"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x + 50}
                      cy="54"
                      r="5"
                      fill="#F4A63B"
                      stroke="#13203A"
                      strokeWidth="2"
                    />
                    <text
                      x={x + 17}
                      y="58"
                      textAnchor="middle"
                      className="font-mono text-[10px] font-bold"
                      fill="#FFFFFF"
                    >
                      INV{i + 1}
                    </text>
                  </g>
                ))}

                <path
                  d="M 218 18 Q 230 6 242 18 T 266 18 T 290 18 T 314 18"
                  fill="none"
                  stroke="#2F9E95"
                  strokeWidth="2.4"
                />
                <text
                  x="198"
                  y="21"
                  textAnchor="end"
                  className="font-mono text-[10px] font-bold"
                  fill="#475569"
                >
                  Periodic Output:
                </text>
              </svg>
            </div>

            {/* PDF Page 4 Style Solid Navy Header Table on Warm Cream */}
            <div className="rounded-2xl overflow-hidden border border-[#D4CCB9]">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-[#13203A] text-white font-bold">
                      <th className="py-3.5 px-4">Parameter</th>
                      <th className="py-3.5 px-4">Digital Ring Counter</th>
                      <th className="py-3.5 px-4">Analog Ring Oscillator</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4CCB9] bg-[#F4EFE7]">
                    {DIGITAL_VS_ANALOG_COMPARISON.map((row) => (
                      <tr key={row.parameter}>
                        <td className="py-3 px-4 font-bold text-[#B86B11]">
                          {row.parameter}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#13203A]">
                          {row.digital}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#1E293B]">
                          {row.analog}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 9: MIDNIGHT NAVY ADVANTAGES & LIMITATIONS (LARGE, BOLD, HIGH CONTRAST) */}
        {slideNumber === 9 && (
          <div className="flex-1 flex flex-col justify-between gap-6">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#43B8B2]">
                Trade-Offs
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Advantages &amp; limitations
              </h2>
            </header>

            <div className="space-y-5">
              {/* Advantages Card */}
              <div className="rounded-2xl bg-[#1F3052] p-6 sm:p-7 space-y-4">
                <h3 className="font-display text-2xl font-bold text-[#43B8B2]">
                  Advantages
                </h3>
                <ul className="space-y-3 text-base sm:text-[19px] font-medium text-slate-100 leading-snug">
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">Very Simple Design:</strong> Easy to construct using standard D or JK flip-flops.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">No Decoder Needed:</strong> One-hot output directly indicates the count state.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">Fast &amp; Glitch-Free Outputs:</strong> Minimal gate delay supports high clock speeds.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">Ideal for Timing &amp; Control:</strong> Generates clean sequential control pulses.</span>
                  </li>
                </ul>
              </div>

              {/* Limitations Card */}
              <div className="rounded-2xl bg-[#1F3052] p-6 sm:p-7 space-y-4">
                <h3 className="font-display text-2xl font-bold text-[#F4A63B]">
                  Limitations
                </h3>
                <ul className="space-y-3 text-base sm:text-[19px] font-medium text-slate-100 leading-snug">
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#F4A63B] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">More Flip-Flops Required:</strong> Uses N flip-flops for only N states (higher hardware cost).</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#F4A63B] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">Low Efficiency:</strong> Wastes <span className="font-mono font-bold text-[#F4A63B]">2ᴺ − N</span> unused states.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#F4A63B] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">Needs Initial Preset (ORI):</strong> Must be initialized to <span className="font-mono font-bold text-white">1000</span> before clocking.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 rounded-full bg-[#F4A63B] shrink-0" aria-hidden="true" />
                    <span><strong className="font-bold text-white">Lock-Out Risk:</strong> Noise into <span className="font-mono font-bold text-white">0000</span> stops counting unless self-corrected.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Self-Correcting NOR Gate Fix */}
            <div className="rounded-2xl bg-[#0D172B] px-6 py-4 text-base text-slate-200 leading-relaxed">
              <strong className="font-bold text-[#F4A63B]">Self-Correcting Fix:</strong>{' '}
              Feed <span className="font-mono font-bold text-white">D₀ = (Q₀ + Q₁ + Q₂)′</span> via a NOR gate so the circuit automatically recovers from <span className="font-mono font-bold text-[#43B8B2]">0000</span> Lock-Out.
            </div>
          </div>
        )}

        {/* SLIDE 10: WARM CREAM APPLICATIONS (Ref PDF Page 6 Sand Cards & Bold Ochre Titles) */}
        {slideNumber === 10 && (
          <div className="flex-1 flex flex-col justify-between gap-6">
            <header className="space-y-2">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#2F9E95]">
                Applications
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#13203A] leading-tight">
                Real-world uses
              </h2>
            </header>

            {/* Matte Sand Cards Grid Matching PDF Page 6 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#E6E0D4] p-6 space-y-2.5">
                <h3 className="font-display text-xl font-bold text-[#B86B11]">
                  Timing &amp; Control Signals
                </h3>
                <p className="text-base sm:text-[17px] font-medium text-[#1E293B] leading-snug">
                  <strong className="font-bold text-[#13203A]">Digital clocks, frequency dividers</strong> (<span className="font-mono font-bold">f_clk / N</span>), and sequential CPU control units.
                </p>
              </div>

              <div className="rounded-2xl bg-[#E6E0D4] p-6 space-y-2.5">
                <h3 className="font-display text-xl font-bold text-[#B86B11]">
                  Sequence Generators
                </h3>
                <p className="text-base sm:text-[17px] font-medium text-[#1E293B] leading-snug">
                  <strong className="font-bold text-[#13203A]">Traffic light controllers</strong> (Red → Yellow → Green) and automated LED chaser displays (<span className="font-mono font-bold">CD4017</span>).
                </p>
              </div>

              <div className="rounded-2xl bg-[#E6E0D4] p-6 space-y-2.5">
                <h3 className="font-display text-xl font-bold text-[#B86B11]">
                  Stepper Motor Control
                </h3>
                <p className="text-base sm:text-[17px] font-medium text-[#1E293B] leading-snug">
                  Energizes 4 stator coils (<span className="font-mono font-bold text-[#13203A]">A → B → C → D</span>) step-by-step without a microcontroller.
                </p>
              </div>

              <div className="rounded-2xl bg-[#E6E0D4] p-6 space-y-2.5">
                <h3 className="font-display text-xl font-bold text-[#B86B11]">
                  Analog TDM &amp; Oscillators
                </h3>
                <p className="text-base sm:text-[17px] font-medium text-[#1E293B] leading-snug">
                  Drives <strong className="font-bold text-[#13203A]">CMOS analog switches</strong> (<span className="font-mono font-bold">CD4066</span>), SAR ADCs, and on-chip ring oscillators.
                </p>
              </div>
            </div>

            <SlideFigure
              src={GENERATED_IMAGES.labOscilloscope}
              alt="Electronics laboratory oscilloscope displaying four phase-shifted square waves next to a stepper motor and breadboard"
              caption="4-phase ring counter oscilloscope waveforms driving a stepper motor testbench."
              className="h-[230px] sm:h-[260px]"
            />
          </div>
        )}

        {/* SLIDE 11: MIDNIGHT NAVY SUMMARY & THANK YOU (Ref PDF Page 7 Exact Aesthetic) */}
        {slideNumber === 11 && (
          <div className="flex-1 flex flex-col justify-between gap-8">
            <div className="space-y-7">
              <header className="space-y-2.5">
                <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-[#43B8B2]">
                  Summary
                </div>
                <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                  Key takeaways
                </h2>
              </header>

              <ul className="space-y-4 text-lg sm:text-[21px] font-medium text-slate-100 leading-relaxed">
                <li className="flex items-start gap-3.5">
                  <span className="mt-3 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                  <span>
                    A <strong className="font-bold text-white">ring counter</strong> is a shift register with its output fed back to its input.
                  </span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="mt-3 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                  <span>
                    A single <strong className="font-bold text-[#F4A63B]">1</strong> circulates, giving <strong className="font-bold text-white">N states from N flip-flops</strong> (and <strong className="font-bold text-white">2N</strong> in a Johnson counter).
                  </span>
                </li>
                <li className="flex items-start gap-3.5">
                  <span className="mt-3 h-2 w-2 rounded-full bg-[#43B8B2] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-bold text-white">Simple, fast, and decoder-free</strong> for timing and control, though less flip-flop efficient than a binary counter.
                  </span>
                </li>
              </ul>

              {/* Compact Formula Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { label: 'Modulus', value: 'N / 2N' },
                  { label: 'Unused', value: '2ᴺ − N' },
                  { label: 'Frequency', value: 'f_clk / N' },
                  { label: 'Duty Cycle', value: '1 / N' },
                ].map((f) => (
                  <div key={f.label} className="rounded-2xl bg-[#1F3052] p-4 space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {f.label}
                    </div>
                    <div className="font-mono text-lg sm:text-xl font-bold text-[#F4A63B] tabular-nums">
                      {f.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Signature Warm Amber Thank You Closing (PDF Page 7) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-4 border-t border-white/10">
              <div className="space-y-2">
                <div className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F4A63B]">
                  Thank you
                </div>
                <div className="text-base sm:text-lg font-semibold text-slate-200">
                  {memberNamesLine}
                </div>
              </div>

              {!isPrintView && onJumpToViva && (
                <button
                  type="button"
                  onClick={onJumpToViva}
                  className="self-start sm:self-end rounded-xl bg-[#F4A63B] px-5 py-2.5 text-sm font-bold text-[#13203A] whitespace-nowrap transition-colors hover:bg-[#e5982e] cursor-pointer"
                >
                  Viva Q&amp;A Practice
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Subtle Minimal Footer on Slides 2..11 */}
      {slideNumber !== 1 && (
        <footer
          className={`flex items-center justify-between gap-4 px-8 sm:px-12 py-3.5 text-xs font-medium ${
            isDark
              ? 'border-t border-white/10 text-slate-400'
              : 'border-t border-[#DFD8CA] text-[#5A5347]'
          }`}
        >
          <span className="truncate">{memberNamesLine}</span>
          <span className="font-mono shrink-0 tabular-nums">
            {slideMeta.number} / {SLIDES.length}
          </span>
        </footer>
      )}
    </article>
  );
}
