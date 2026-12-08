import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  StepForward,
} from 'lucide-react';

interface RingCounterSimulatorProps {
  compact?: boolean;
  vertical?: boolean;
}

export function RingCounterSimulator({
  compact = false,
  vertical = false,
}: RingCounterSimulatorProps) {
  const [bitWidth, setBitWidth] = useState<number>(4);
  const [mode, setMode] = useState<'straight' | 'johnson'>('straight');
  const [selfCorrecting, setSelfCorrecting] = useState<boolean>(false);
  const [bits, setBits] = useState<number[]>([1, 0, 0, 0]);
  const [clockCount, setClockCount] = useState<number>(0);
  const [frequencyHz, setFrequencyHz] = useState<number>(1.5);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [history, setHistory] = useState<string[]>(['1000']);

  const createInitialBits = (n: number, counterMode: 'straight' | 'johnson') => {
    const arr = Array.from({ length: n }, () => 0);
    if (counterMode === 'straight') arr[0] = 1;
    return arr;
  };

  const resetCounter = useCallback(
    (n = bitWidth, counterMode = mode) => {
      const next = createInitialBits(n, counterMode);
      setBits(next);
      setClockCount(0);
      setHistory([next.join('')]);
    },
    [bitWidth, mode]
  );

  const stepClock = useCallback(() => {
    setBits((prev) => {
      let nextFirst: number;
      if (mode === 'straight') {
        if (selfCorrecting) {
          // NOR of first N-1 flip-flops guarantees recovery from 0000 or multi-bit noise
          const allFirstZero = prev.slice(0, prev.length - 1).every((b) => b === 0);
          nextFirst = allFirstZero ? 1 : 0;
        } else {
          nextFirst = prev[prev.length - 1];
        }
      } else {
        // Johnson (Twisted Ring): inverted Q_{N-1} -> D0
        nextFirst = prev[prev.length - 1] === 1 ? 0 : 1;
      }

      const nextBits = [nextFirst, ...prev.slice(0, prev.length - 1)];
      setHistory((h) => [nextBits.join(''), ...h].slice(0, 6));
      return nextBits;
    });
    setClockCount((c) => c + 1);
  }, [mode, selfCorrecting]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = Math.max(200, Math.round(1000 / frequencyHz));
    const timer = window.setInterval(stepClock, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, frequencyHz, stepClock]);

  const handleWidthChange = (nextN: number) => {
    setIsPlaying(false);
    setBitWidth(nextN);
    resetCounter(nextN, mode);
  };

  const handleModeChange = (nextMode: 'straight' | 'johnson') => {
    setIsPlaying(false);
    setMode(nextMode);
    if (nextMode === 'johnson') setSelfCorrecting(false);
    resetCounter(bitWidth, nextMode);
  };

  const handleInjectLockout = () => {
    setIsPlaying(false);
    const zeros = Array.from({ length: bitWidth }, () => 0);
    setBits(zeros);
    setHistory((h) => [zeros.join(''), ...h].slice(0, 6));
  };

  const toggleBitManual = (index: number) => {
    setBits((prev) => {
      const updated = prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b));
      setHistory((h) => [updated.join(''), ...h].slice(0, 6));
      return updated;
    });
  };

  const onesCount = bits.filter((b) => b === 1).length;
  const isLockedOut = mode === 'straight' && onesCount !== 1;
  const modulus = mode === 'straight' ? bitWidth : 2 * bitWidth;
  const outFreq = (frequencyHz / modulus).toFixed(2);
  const dutyCycle = mode === 'straight' ? `${Math.round(100 / bitWidth)}%` : '50%';
  const decimalValue = parseInt(bits.join(''), 2);

  // Circular ring node coordinates
  const ringRadius = 74;
  const centerX = 120;
  const centerY = 110;

  return (
    <div
      className={
        vertical
          ? 'flex flex-col gap-5'
          : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch'
      }
    >
      {/* Main Zone: Interactive Stage */}
      <div
        className={`${
          vertical ? '' : 'lg:col-span-8'
        } flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5`}
      >
        {/* Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-900">
              {bitWidth}-Bit {mode === 'straight' ? 'Straight Ring Counter' : 'Johnson (Twisted) Counter'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Mod-{modulus}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Unused: {Math.pow(2, bitWidth) - modulus}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              isLockedOut ? 'text-[#B45309]' : 'text-[#047857]'
            }`}
          >
            {isLockedOut ? (
              <>
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>
                  Invalid State ({onesCount === 0 ? 'Lock-Out 0000' : `${onesCount} HIGH bits`})
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Valid Nominal Sequence</span>
              </>
            )}
          </div>
        </div>

        {/* Visual Dual Representation: Circular Ring + Linear Flip-Flop Stage */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Circular Ring Topology */}
          <div className="md:col-span-5 flex flex-col items-center justify-center rounded-lg border border-slate-100 bg-slate-50/70 py-3 px-2">
            <svg
              viewBox="0 0 240 220"
              className={`w-full ${compact ? 'max-h-[175px]' : 'max-h-[210px]'} h-auto select-none`}
              role="img"
              aria-label="Circular flip-flop ring topology showing active logic states"
            >
              {/* Connecting Ring Track */}
              <circle
                cx={centerX}
                cy={centerY}
                r={ringRadius}
                fill="none"
                stroke={isLockedOut ? '#F59E0B' : '#CBD5E1'}
                strokeWidth="2"
                strokeDasharray={mode === 'johnson' ? '6 4' : undefined}
              />

              {/* Center Telemetry */}
              <text
                x={centerX}
                y={centerY - 8}
                textAnchor="middle"
                className="font-mono text-[11px] font-medium"
                fill="#64748B"
              >
                {mode === 'straight' ? 'Q_last → D0' : 'Q′_last → D0'}
              </text>
              <text
                x={centerX}
                y={centerY + 11}
                textAnchor="middle"
                className="font-mono text-[15px] font-bold"
                fill="#0F172A"
              >
                {bits.join('')}
              </text>
              <text
                x={centerX}
                y={centerY + 26}
                textAnchor="middle"
                className="font-mono text-[10px]"
                fill="#64748B"
              >
                CLK #{clockCount}
              </text>

              {/* Flip-flop nodes arranged around circle */}
              {bits.map((bit, idx) => {
                const angle = (idx / bitWidth) * Math.PI * 2 - Math.PI / 2;
                const x = centerX + ringRadius * Math.cos(angle);
                const y = centerY + ringRadius * Math.sin(angle);
                const isHigh = bit === 1;
                return (
                  <g
                    key={idx}
                    onClick={() => toggleBitManual(idx)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={x}
                      cy={y}
                      r="21"
                      fill={isHigh ? '#047857' : '#FFFFFF'}
                      stroke={isHigh ? '#047857' : '#94A3B8'}
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={y - 2}
                      textAnchor="middle"
                      className="font-mono text-[10px] font-semibold"
                      fill={isHigh ? '#D1FAE5' : '#64748B'}
                    >
                      Q{idx}
                    </text>
                    <text
                      x={x}
                      y={y + 11}
                      textAnchor="middle"
                      className="font-mono text-[12px] font-bold"
                      fill={isHigh ? '#FFFFFF' : '#0F172A'}
                    >
                      {bit}
                    </text>
                  </g>
                );
              })}
            </svg>
            <span className="text-[11px] text-slate-500 mt-1">
              Click any node to flip bit manually
            </span>
          </div>

          {/* Linear Flip-Flop Output Bank */}
          <div className="md:col-span-7 flex flex-col gap-3">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {bits.map((bit, idx) => {
                const isHigh = bit === 1;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleBitManual(idx)}
                    className={`flex flex-col items-center justify-center rounded-lg border px-2.5 py-3 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] ${
                      isHigh
                        ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-semibold">FF{idx} (Q{idx})</span>
                    <span className="mt-1 font-mono text-2xl font-bold tabular-nums leading-none">
                      {bit}
                    </span>
                    <span className="mt-1 text-[10px] font-medium">
                      {isHigh ? 'HIGH · ON' : 'LOW · OFF'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Engineering Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="text-[11px] text-slate-500">Output Freq</div>
                <div className="font-mono text-xs font-semibold text-[#0369A1] tabular-nums">
                  {outFreq} Hz
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="text-[11px] text-slate-500">Duty Cycle</div>
                <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {dutyCycle}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="text-[11px] text-slate-500">Decimal</div>
                <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {decimalValue}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <div className="text-[11px] text-slate-500">Feedback D0</div>
                <div className="font-mono text-xs font-semibold text-[#047857] tabular-nums">
                  Next ={' '}
                  {mode === 'straight'
                    ? selfCorrecting
                      ? bits.slice(0, bits.length - 1).every((b) => b === 0)
                        ? 1
                        : 0
                      : bits[bits.length - 1]
                    : bits[bits.length - 1] === 1
                      ? 0
                      : 1}
                </div>
              </div>
            </div>

            {/* Recent State Trail */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
              <span className="font-medium text-slate-700">Recent states:</span>
              {history.map((st, idx) => (
                <span
                  key={`${st}-${idx}`}
                  className={`font-mono tabular-nums ${
                    idx === 0 ? 'font-semibold text-[#0369A1]' : 'text-slate-500'
                  }`}
                >
                  {st}
                  {idx < history.length - 1 ? ' ←' : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Control & Concept Deck */}
      <div
        className={`${
          vertical ? '' : 'lg:col-span-4'
        } flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5`}
      >
        <div className="space-y-4">
          {/* Primary Playback Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? 'Pause Clock' : 'Run Clock'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                stepClock();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
            >
              <StepForward className="h-3.5 w-3.5" />
              Step CLK
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                resetCounter();
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
              aria-label="Reset counter via ORI"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              ORI
            </button>
          </div>

          {/* Topology Mode Selector */}
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1.5">Counter Topology</div>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => handleModeChange('straight')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'straight'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Straight Ring
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('johnson')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  mode === 'johnson'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Johnson (Twisted)
              </button>
            </div>
          </div>

          {/* Bit Width Selector */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-700">Flip-Flop Stages (N)</span>
              <span className="font-mono text-slate-600 tabular-nums">{bitWidth} stages</span>
            </div>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/70 p-1">
              {[3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleWidthChange(n)}
                  className={`rounded-md py-1.5 font-mono text-xs font-semibold transition-colors ${
                    bitWidth === n
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {n}-bit
                </button>
              ))}
            </div>
          </div>

          {/* Clock Frequency Slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="ring-freq-slider" className="font-semibold text-slate-700">
                Clock Frequency (f_clk)
              </label>
              <span className="font-mono font-semibold text-[#0369A1] tabular-nums">
                {frequencyHz.toFixed(1)} Hz
              </span>
            </div>
            <input
              id="ring-freq-slider"
              type="range"
              min="0.5"
              max="4.0"
              step="0.5"
              value={frequencyHz}
              onChange={(e) => setFrequencyHz(parseFloat(e.target.value))}
              className="w-full accent-[#0369A1] cursor-pointer"
            />
            <div className="flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
              <span>0.5 Hz</span>
              <span>2.0 Hz</span>
              <span>4.0 Hz</span>
            </div>
          </div>
        </div>

        {/* Fault & Self-Correction Lab Controls */}
        {mode === 'straight' && (
          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleInjectLockout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 whitespace-nowrap shrink-0 transition-colors hover:bg-amber-100"
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Inject 0000 Fault
              </button>

              <button
                type="button"
                onClick={() => setSelfCorrecting((s) => !s)}
                aria-pressed={selfCorrecting}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selfCorrecting
                    ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                NOR Fix: {selfCorrecting ? 'ON' : 'OFF'}
              </button>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {selfCorrecting
                ? 'Self-correcting NOR feedback active: D0 = NOR(Q0…Qₙ₋₂) automatically recovers from 0000 on the next clock edge.'
                : 'Try injecting 0000 to see Lock-Out live, then turn NOR Fix ON and step the clock.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
