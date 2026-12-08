import { useEffect, useState } from 'react';
import { Pause, Play, StepForward } from 'lucide-react';

interface TimingDiagramProps {
  compact?: boolean;
}

export function TimingDiagram({ compact = false }: TimingDiagramProps) {
  const [mode, setMode] = useState<'straight' | 'johnson'>('straight');
  const [activeCycle, setActiveCycle] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const totalCycles = 8;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveCycle((prev) => (prev + 1) % totalCycles);
    }, 850);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  // Compute states across cycles 0..8
  const states: number[][] = [];
  let curr = mode === 'straight' ? [1, 0, 0, 0] : [0, 0, 0, 0];
  for (let c = 0; c < totalCycles; c++) {
    states.push(curr);
    const fb = mode === 'straight' ? curr[3] : curr[3] === 1 ? 0 : 1;
    curr = [fb, curr[0], curr[1], curr[2]];
  }

  const leftPad = 76;
  const colW = 80;
  const width = leftPad + totalCycles * colW + 24;

  const buildSquareWavePath = (values: number[], yLow: number, yHigh: number) => {
    let d = `M ${leftPad} ${values[0] ? yHigh : yLow}`;
    for (let i = 0; i < values.length; i++) {
      const xStart = leftPad + i * colW;
      const xEnd = xStart + colW;
      const y = values[i] ? yHigh : yLow;
      if (i > 0) {
        const prevY = values[i - 1] ? yHigh : yLow;
        if (prevY !== y) {
          d += ` L ${xStart} ${y}`;
        }
      }
      d += ` L ${xEnd} ${y}`;
    }
    return d;
  };

  // Clock path: rising edge at the start of every cycle
  const buildClockPath = (yLow: number, yHigh: number) => {
    let d = `M ${leftPad} ${yLow}`;
    for (let i = 0; i < totalCycles; i++) {
      const x0 = leftPad + i * colW;
      const xMid = x0 + colW * 0.5;
      const x1 = x0 + colW;
      d += ` L ${x0} ${yHigh} L ${xMid} ${yHigh} L ${xMid} ${yLow} L ${x1} ${yLow}`;
    }
    return d;
  };

  const rows = [
    { label: 'Q0', color: '#0369A1', values: states.map((s) => s[0]) },
    { label: 'Q1', color: '#047857', values: states.map((s) => s[1]) },
    { label: 'Q2', color: '#B45309', values: states.map((s) => s[2]) },
    { label: 'Q3', color: '#475569', values: states.map((s) => s[3]) },
  ];

  const currentBits = states[activeCycle];

  return (
    <div className="flex flex-col gap-4">
      {/* Controls & Formula Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Waveform counter type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'straight'}
            onClick={() => {
              setMode('straight');
              setActiveCycle(0);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'straight'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Straight Ring (Mod-4 · 25% Duty)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'johnson'}
            onClick={() => {
              setMode('johnson');
              setActiveCycle(0);
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              mode === 'johnson'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Johnson Counter (Mod-8 · 50% Duty)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#075985]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play Sweep'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setActiveCycle((c) => (c + 1) % totalCycles);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50"
          >
            <StepForward className="h-3.5 w-3.5" />
            Next Cycle
          </button>
        </div>
      </div>

      {/* Oscilloscope Waveform Canvas */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} 296`}
          className={`w-full ${compact ? 'max-h-[250px]' : 'max-h-[300px]'} h-auto select-none`}
          role="img"
          aria-label="Digital timing diagram showing CLK and outputs Q0 through Q3"
        >
          {/* Active clock cycle highlight column */}
          <rect
            x={leftPad + activeCycle * colW}
            y="18"
            width={colW}
            height="252"
            fill="#0369A1"
            fillOpacity="0.07"
          />

          {/* Vertical rising-edge trigger grid lines */}
          {Array.from({ length: totalCycles + 1 }).map((_, i) => {
            const x = leftPad + i * colW;
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1="20"
                  x2={x}
                  y2="270"
                  stroke={i === activeCycle ? '#0369A1' : '#CBD5E1'}
                  strokeWidth={i === activeCycle ? 1.5 : 1}
                  strokeDasharray={i === activeCycle ? undefined : '4 4'}
                />
                {i < totalCycles && (
                  <g
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveCycle(i);
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y="2"
                      width={colW}
                      height="18"
                      fill="transparent"
                    />
                    <text
                      x={x + colW / 2}
                      y="14"
                      textAnchor="middle"
                      className="font-mono text-[11px] font-semibold"
                      fill={i === activeCycle ? '#0369A1' : '#64748B'}
                    >
                      T{i}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* CLK Trace */}
          <text
            x="16"
            y="50"
            className="font-mono text-[12px] font-semibold"
            fill="#0F172A"
          >
            CLK
          </text>
          <path
            d={buildClockPath(58, 30)}
            fill="none"
            stroke="#0F172A"
            strokeWidth="2"
          />

          {/* Q0..Q3 Traces */}
          {rows.map((row, rIdx) => {
            const baseY = 104 + rIdx * 48;
            const highY = baseY - 24;
            return (
              <g key={row.label}>
                {/* Subtle baseline */}
                <line
                  x1={leftPad}
                  y1={baseY}
                  x2={leftPad + totalCycles * colW}
                  y2={baseY}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                />
                <text
                  x="16"
                  y={baseY - 7}
                  className="font-mono text-[12px] font-semibold"
                  fill={row.color}
                >
                  {row.label}
                </text>
                <text
                  x="46"
                  y={baseY - 7}
                  className="font-mono text-[10px]"
                  fill="#64748B"
                >
                  ={row.values[activeCycle]}
                </text>
                <path
                  d={buildSquareWavePath(row.values, baseY, highY)}
                  fill="none"
                  stroke={row.color}
                  strokeWidth="2.4"
                  strokeLinejoin="miter"
                />
                {/* Logic state markers inside each cycle */}
                {row.values.map((v, cIdx) => (
                  <text
                    key={cIdx}
                    x={leftPad + cIdx * colW + colW / 2}
                    y={v === 1 ? highY + 15 : baseY - 4}
                    textAnchor="middle"
                    className="font-mono text-[10px] font-medium"
                    fill={v === 1 ? row.color : '#94A3B8'}
                  >
                    {v}
                  </text>
                ))}
              </g>
            );
          })}

          {/* Bottom Period Annotation */}
          <line
            x1={leftPad}
            y1="282"
            x2={leftPad + (mode === 'straight' ? 4 : 8) * colW}
            y2="282"
            stroke="#0369A1"
            strokeWidth="1.5"
          />
          <text
            x={leftPad + (mode === 'straight' ? 2 : 4) * colW}
            y="293"
            textAnchor="middle"
            className="font-mono text-[11px] font-semibold"
            fill="#0369A1"
          >
            {mode === 'straight'
              ? '1 Full Output Cycle = 4 · T_clk  (f_out = f_clk / 4)'
              : '1 Full Output Cycle = 8 · T_clk  (f_out = f_clk / 8)'}
          </text>
        </svg>
      </div>

      {/* Live Readout Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="text-slate-500">Inspected Cycle</div>
          <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
            T{activeCycle} · Q = {currentBits.join('')}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="text-slate-500">Frequency Division</div>
          <div className="mt-0.5 font-mono font-semibold text-[#0369A1] tabular-nums">
            {mode === 'straight' ? 'f_out = f_clk / 4' : 'f_out = f_clk / 8'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="text-slate-500">Duty Cycle</div>
          <div className="mt-0.5 font-mono font-semibold text-[#047857] tabular-nums">
            {mode === 'straight' ? '25% (1 / N)' : '50% (Symmetric)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="text-slate-500">Phase Offset</div>
          <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
            {mode === 'straight' ? '90° per stage' : '45° per stage'}
          </div>
        </div>
      </div>
    </div>
  );
}
