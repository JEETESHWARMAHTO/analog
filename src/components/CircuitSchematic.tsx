import { useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';

export type SchematicMode = 'straight' | 'johnson' | 'self-correcting';

interface CircuitSchematicProps {
  initialMode?: SchematicMode;
  compact?: boolean;
}

type FocusPart = 'ff0' | 'ff1' | 'ff2' | 'ff3' | 'feedback' | 'clock' | 'ori';

const PART_DETAILS: Record<
  FocusPart,
  { title: string; equation: string; description: string }
> = {
  ff0: {
    title: 'Stage 0 · D Flip-Flop (FF0)',
    equation: 'Q0(t+1) = D0(t)',
    description:
      'Receives the feedback signal at D0. Equipped with an active-low PRESET (PR′) connected to ORI so it starts at Logic 1 (HIGH) during initialization.',
  },
  ff1: {
    title: 'Stage 1 · D Flip-Flop (FF1)',
    equation: 'D1 = Q0  →  Q1(t+1) = Q0(t)',
    description:
      'Captures the output of FF0 on every rising clock edge. Connected to active-low CLEAR (CLR′) so it initializes to Logic 0 (LOW).',
  },
  ff2: {
    title: 'Stage 2 · D Flip-Flop (FF2)',
    equation: 'D2 = Q1  →  Q2(t+1) = Q1(t)',
    description:
      'Shifts the active HIGH pulse to the third phase output (180° phase lag relative to Q0). Cleared to 0 when ORI is asserted.',
  },
  ff3: {
    title: 'Stage 3 · D Flip-Flop (FF3)',
    equation: 'D3 = Q2  →  Feedback Source',
    description:
      'Final shift-register stage. Its output Q3 (Straight) or Q3′ (Johnson) closes the loop back to D0 to create continuous circulation.',
  },
  feedback: {
    title: 'Closed Feedback Path',
    equation: 'Straight: D0 = Q3  |  Johnson: D0 = Q3′  |  Self-Fix: D0 = (Q0+Q1+Q2)′',
    description:
      'Defines the counter topology. Direct feedback yields Mod-N; inverted feedback yields Mod-2N; NOR feedback auto-corrects invalid states.',
  },
  clock: {
    title: 'Synchronous Clock Bus (CLK)',
    equation: 'All FF triggered simultaneously on ↑ Edge',
    description:
      'Because every flip-flop shares one common clock line, outputs change in lockstep with minimal skew and zero ripple propagation delay.',
  },
  ori: {
    title: 'Overriding Input (ORI)',
    equation: 'ORI = 0 → PR0′=0, CLR1′=CLR2′=CLR3′=0',
    description:
      'Asynchronous initialization line. Pulling ORI momentarily LOW presets Q0 = 1 and clears Q1 = Q2 = Q3 = 0, loading the 1000 seed state.',
  },
};

export function CircuitSchematic({
  initialMode = 'straight',
  compact = false,
}: CircuitSchematicProps) {
  const [mode, setMode] = useState<SchematicMode>(initialMode);
  const [bits, setBits] = useState<number[]>([1, 0, 0, 0]);
  const [selectedPart, setSelectedPart] = useState<FocusPart>('feedback');
  const [pulseCount, setPulseCount] = useState(0);

  const computeFeedbackBit = (current: number[], activeMode: SchematicMode) => {
    if (activeMode === 'straight') return current[3];
    if (activeMode === 'johnson') return current[3] === 1 ? 0 : 1;
    // Self-correcting: NOR(Q0, Q1, Q2)
    return current[0] === 0 && current[1] === 0 && current[2] === 0 ? 1 : 0;
  };

  const feedbackVal = computeFeedbackBit(bits, mode);

  const handleStep = () => {
    const nextD0 = computeFeedbackBit(bits, mode);
    setBits([nextD0, bits[0], bits[1], bits[2]]);
    setPulseCount((p) => p + 1);
  };

  const handleReset = (targetMode: SchematicMode = mode) => {
    setBits(targetMode === 'johnson' ? [0, 0, 0, 0] : [1, 0, 0, 0]);
    setPulseCount(0);
  };

  const handleModeChange = (nextMode: SchematicMode) => {
    setMode(nextMode);
    handleReset(nextMode);
    setSelectedPart('feedback');
  };

  const ffX = [110, 270, 430, 590];
  const ffW = 104;
  const ffH = 112;
  const ffY = 74;

  const info = PART_DETAILS[selectedPart];

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Circuit topology mode"
        >
          {(
            [
              ['straight', 'Straight (Q3 → D0)'],
              ['johnson', 'Johnson (Q3′ → D0)'],
              ['self-correcting', 'Self-Correcting NOR'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => handleModeChange(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            CLK #{pulseCount} · State {bits.join('')}
          </span>
          <button
            type="button"
            onClick={handleStep}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0369A1] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#075985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
          >
            <StepForward className="h-3.5 w-3.5" />
            Pulse CLK
          </button>
          <button
            type="button"
            onClick={() => handleReset(mode)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ORI Reset
          </button>
        </div>
      </div>

      {/* Interactive SVG Circuit Canvas */}
      <div className="rounded-xl border border-slate-200 bg-white bg-schematic-grid p-3 overflow-x-auto">
        <svg
          viewBox="0 0 780 300"
          className={`w-full ${compact ? 'max-h-[260px]' : 'max-h-[320px]'} h-auto select-none`}
          role="img"
          aria-label="Interactive 4-Bit Ring Counter D-Flip-Flop Schematic"
        >
          <defs>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#047857" />
            </marker>
            <marker
              id="arrow-idle"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
            </marker>
            <marker
              id="arrow-fb-high"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
            </marker>
          </defs>

          {/* Top Feedback Loop */}
          <g
            onClick={() => setSelectedPart('feedback')}
            className="cursor-pointer"
          >
            {mode !== 'self-correcting' ? (
              <>
                <path
                  d={
                    mode === 'straight'
                      ? `M ${ffX[3] + ffW} ${ffY + 34} L 742 ${ffY + 34} L 742 26 L 62 26 L 62 ${ffY + 34} L ${ffX[0] - 4} ${ffY + 34}`
                      : `M ${ffX[3] + ffW + 8} ${ffY + 84} L 742 ${ffY + 84} L 742 26 L 62 26 L 62 ${ffY + 34} L ${ffX[0] - 4} ${ffY + 34}`
                  }
                  fill="none"
                  stroke={
                    selectedPart === 'feedback'
                      ? '#B45309'
                      : feedbackVal === 1
                        ? '#047857'
                        : '#64748B'
                  }
                  strokeWidth={selectedPart === 'feedback' || feedbackVal === 1 ? 2.5 : 1.75}
                  strokeDasharray={feedbackVal === 1 ? '6 4' : undefined}
                  markerEnd={
                    selectedPart === 'feedback'
                      ? 'url(#arrow-fb-high)'
                      : feedbackVal === 1
                        ? 'url(#arrow-active)'
                        : 'url(#arrow-idle)'
                  }
                />
                <rect
                  x="292"
                  y="11"
                  width="216"
                  height="28"
                  rx="6"
                  fill={selectedPart === 'feedback' ? '#FEF3C7' : '#FFFFFF'}
                  stroke={selectedPart === 'feedback' ? '#B45309' : '#CBD5E1'}
                  strokeWidth="1.2"
                />
                <text
                  x="400"
                  y="29"
                  textAnchor="middle"
                  className="font-mono text-[11px] font-semibold"
                  fill={selectedPart === 'feedback' ? '#92400E' : '#334155'}
                >
                  {mode === 'straight'
                    ? `Feedback: Q3 → D0 (${feedbackVal === 1 ? 'HIGH 1' : 'LOW 0'})`
                    : `Inverted Feedback: Q3′ → D0 (${feedbackVal === 1 ? 'HIGH 1' : 'LOW 0'})`}
                </text>
              </>
            ) : (
              <>
                {/* NOR gate taps from Q0, Q1, Q2 */}
                {[0, 1, 2].map((idx) => (
                  <path
                    key={idx}
                    d={`M ${ffX[idx] + ffW + 18} ${ffY + 34} L ${ffX[idx] + ffW + 18} ${38 - idx * 8} L 348 ${38 - idx * 8}`}
                    fill="none"
                    stroke={bits[idx] === 1 ? '#047857' : '#94A3B8'}
                    strokeWidth={bits[idx] === 1 ? 2 : 1.4}
                  />
                ))}
                {/* 3-input NOR Box */}
                <rect
                  x="348"
                  y="14"
                  width="104"
                  height="32"
                  rx="6"
                  fill={selectedPart === 'feedback' ? '#FEF3C7' : '#FFFFFF'}
                  stroke={selectedPart === 'feedback' ? '#B45309' : '#0369A1'}
                  strokeWidth="1.6"
                />
                <text
                  x="400"
                  y="34"
                  textAnchor="middle"
                  className="font-mono text-[11px] font-semibold"
                  fill="#0F172A"
                >
                  NOR (Q0,1,2)
                </text>
                <path
                  d={`M 348 30 L 62 30 L 62 ${ffY + 34} L ${ffX[0] - 4} ${ffY + 34}`}
                  fill="none"
                  stroke={feedbackVal === 1 ? '#047857' : '#64748B'}
                  strokeWidth={feedbackVal === 1 ? 2.5 : 1.75}
                  markerEnd={feedbackVal === 1 ? 'url(#arrow-active)' : 'url(#arrow-idle)'}
                />
              </>
            )}
          </g>

          {/* Inter-stage Connections (Q_i -> D_{i+1}) */}
          {[0, 1, 2].map((idx) => {
            const x1 = ffX[idx] + ffW;
            const x2 = ffX[idx + 1] - 4;
            const y = ffY + 34;
            const isHigh = bits[idx] === 1;
            return (
              <g key={idx}>
                <line
                  x1={x1}
                  y1={y}
                  x2={x2}
                  y2={y}
                  stroke={isHigh ? '#047857' : '#64748B'}
                  strokeWidth={isHigh ? 2.5 : 1.75}
                  markerEnd={isHigh ? 'url(#arrow-active)' : 'url(#arrow-idle)'}
                />
                {/* Output tap upward dot */}
                <circle
                  cx={x1 + 18}
                  cy={y}
                  r="3.2"
                  fill={isHigh ? '#047857' : '#64748B'}
                />
                <text
                  x={x1 + 26}
                  y={y - 8}
                  className="font-mono text-[11px] font-semibold"
                  fill={isHigh ? '#047857' : '#475569'}
                >
                  Q{idx}={bits[idx]}
                </text>
              </g>
            );
          })}

          {/* Output label for Q3 */}
          <text
            x={ffX[3] + ffW + 8}
            y={ffY + 26}
            className="font-mono text-[11px] font-semibold"
            fill={bits[3] === 1 ? '#047857' : '#475569'}
          >
            Q3={bits[3]}
          </text>

          {/* Four D-Flip-Flops */}
          {ffX.map((x, idx) => {
            const partKey = `ff${idx}` as FocusPart;
            const isSelected = selectedPart === partKey;
            const isHigh = bits[idx] === 1;
            return (
              <g
                key={idx}
                onClick={() => setSelectedPart(partKey)}
                className="cursor-pointer"
              >
                {/* FF Body */}
                <rect
                  x={x}
                  y={ffY}
                  width={ffW}
                  height={ffH}
                  rx="8"
                  fill={isHigh ? '#ECFDF5' : '#FFFFFF'}
                  stroke={
                    isSelected
                      ? '#0369A1'
                      : isHigh
                        ? '#047857'
                        : '#94A3B8'
                  }
                  strokeWidth={isSelected ? 2.4 : isHigh ? 2 : 1.5}
                />

                {/* Top Preset / Clear pin indicator */}
                {idx === 0 ? (
                  <>
                    <circle
                      cx={x + ffW / 2}
                      cy={ffY - 4}
                      r="3.5"
                      fill="#FFFFFF"
                      stroke="#0369A1"
                      strokeWidth="1.5"
                    />
                    <text
                      x={x + ffW / 2}
                      y={ffY + 15}
                      textAnchor="middle"
                      className="font-mono text-[10px] font-semibold"
                      fill="#0369A1"
                    >
                      PR′
                    </text>
                  </>
                ) : (
                  <>
                    <circle
                      cx={x + ffW / 2}
                      cy={ffY + ffH + 4}
                      r="3.5"
                      fill="#FFFFFF"
                      stroke="#0369A1"
                      strokeWidth="1.5"
                    />
                    <text
                      x={x + ffW / 2}
                      y={ffY + ffH - 7}
                      textAnchor="middle"
                      className="font-mono text-[10px] font-semibold"
                      fill="#0369A1"
                    >
                      CLR′
                    </text>
                  </>
                )}

                {/* Internal Labels */}
                <text
                  x={x + 12}
                  y={ffY + 38}
                  className="font-mono text-[11px] font-semibold"
                  fill="#334155"
                >
                  D{idx}
                </text>
                <text
                  x={x + ffW - 24}
                  y={ffY + 38}
                  className="font-mono text-[11px] font-semibold"
                  fill={isHigh ? '#047857' : '#334155'}
                >
                  Q{idx}
                </text>
                <text
                  x={x + ffW - 28}
                  y={ffY + 88}
                  className="font-mono text-[11px] font-medium"
                  fill="#64748B"
                >
                  Q{idx}′
                </text>
                {/* Inverted bubble on Q3' for Johnson */}
                {idx === 3 && (
                  <circle
                    cx={x + ffW + 4}
                    cy={ffY + 84}
                    r="3.8"
                    fill="#FFFFFF"
                    stroke={mode === 'johnson' ? '#B45309' : '#94A3B8'}
                    strokeWidth="1.5"
                  />
                )}

                {/* Clock triangle */}
                <polygon
                  points={`${x},${ffY + 76} ${x + 11},${ffY + 83} ${x},${ffY + 90}`}
                  fill="none"
                  stroke="#0369A1"
                  strokeWidth="1.4"
                />

                {/* Center FF Name & Live State */}
                <text
                  x={x + ffW / 2}
                  y={ffY + 56}
                  textAnchor="middle"
                  className="font-sans text-[12px] font-bold"
                  fill="#0F172A"
                >
                  FF{idx}
                </text>
                <text
                  x={x + ffW / 2}
                  y={ffY + 74}
                  textAnchor="middle"
                  className="font-mono text-[11px] font-semibold"
                  fill={isHigh ? '#047857' : '#64748B'}
                >
                  {isHigh ? '1 · HIGH' : '0 · LOW'}
                </text>
              </g>
            );
          })}

          {/* Common Synchronous Clock Line */}
          <g onClick={() => setSelectedPart('clock')} className="cursor-pointer">
            <line
              x1="44"
              y1="234"
              x2={ffX[3] - 18}
              y2="234"
              stroke={selectedPart === 'clock' ? '#0369A1' : '#334155'}
              strokeWidth={selectedPart === 'clock' ? 2.5 : 1.8}
            />
            {ffX.map((x, idx) => (
              <path
                key={idx}
                d={`M ${x - 18} 234 L ${x - 18} ${ffY + 83} L ${x} ${ffY + 83}`}
                fill="none"
                stroke={selectedPart === 'clock' ? '#0369A1' : '#334155'}
                strokeWidth={selectedPart === 'clock' ? 2.2 : 1.6}
              />
            ))}
            <text
              x="16"
              y="238"
              className="font-mono text-[12px] font-semibold"
              fill="#0369A1"
            >
              CLK
            </text>
          </g>

          {/* ORI (Overriding Input) Bus */}
          <g onClick={() => setSelectedPart('ori')} className="cursor-pointer">
            {/* Main bottom ORI rail */}
            <path
              d={`M 44 272 L ${ffX[3] + ffW / 2} 272`}
              fill="none"
              stroke={selectedPart === 'ori' ? '#0369A1' : '#64748B'}
              strokeWidth={selectedPart === 'ori' ? 2.4 : 1.5}
              strokeDasharray="4 3"
            />
            {/* Tap up to FF0 Preset (routed neatly left of FF0) */}
            <path
              d={`M 82 272 L 82 54 L ${ffX[0] + ffW / 2} 54 L ${ffX[0] + ffW / 2} ${ffY - 8}`}
              fill="none"
              stroke={selectedPart === 'ori' ? '#0369A1' : '#64748B'}
              strokeWidth={selectedPart === 'ori' ? 2.2 : 1.5}
              strokeDasharray="4 3"
            />
            {/* Taps up to FF1, FF2, FF3 CLEAR */}
            {[1, 2, 3].map((idx) => (
              <line
                key={idx}
                x1={ffX[idx] + ffW / 2}
                y1="272"
                x2={ffX[idx] + ffW / 2}
                y2={ffY + ffH + 8}
                stroke={selectedPart === 'ori' ? '#0369A1' : '#64748B'}
                strokeWidth={selectedPart === 'ori' ? 2.2 : 1.5}
                strokeDasharray="4 3"
              />
            ))}
            <text
              x="16"
              y="276"
              className="font-mono text-[12px] font-semibold"
              fill="#475569"
            >
              ORI
            </text>
            <text
              x="390"
              y="290"
              textAnchor="middle"
              className="font-sans text-[11px]"
              fill="#64748B"
            >
              Click any flip-flop, feedback line, CLK, or ORI bus to inspect its role
            </text>
          </g>
        </svg>
      </div>

      {/* Selected Component Technical Callout (Zero wall of text, hairline bordered) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-900">{info.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#0369A1]">{info.equation}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {info.description}
          </p>
        </div>
      </div>
    </div>
  );
}
