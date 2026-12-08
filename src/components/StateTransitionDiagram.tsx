import { useState } from 'react';
import { FOUR_BIT_TRUTH_TABLE } from '../data/presentationData';

interface StateTransitionDiagramProps {
  vertical?: boolean;
}

export function StateTransitionDiagram({ vertical = false }: StateTransitionDiagramProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const states = [
    { label: '1000', desc: 'Q0 HIGH · 0°', x: 140, y: 42 },
    { label: '0100', desc: 'Q1 HIGH · 90°', x: 242, y: 130 },
    { label: '0010', desc: 'Q2 HIGH · 180°', x: 140, y: 218 },
    { label: '0001', desc: 'Q3 HIGH · 270°', x: 38, y: 130 },
  ];

  const activeNodeIdx = selectedIndex % 4;

  return (
    <div
      className={
        vertical
          ? 'flex flex-col gap-5'
          : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch'
      }
    >
      {/* Synchronized Truth Table */}
      <div
        className={`${
          vertical ? '' : 'lg:col-span-7'
        } flex flex-col justify-between rounded-xl border border-slate-200 bg-white overflow-hidden`}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-900">
            4-Bit Straight Ring Counter Truth Table
          </span>
          <span className="text-xs text-slate-500">Click any row to inspect</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-3">CLK Pulse</th>
                <th className="py-2.5 px-3">ORI</th>
                <th className="py-2.5 px-3 text-center">Q0</th>
                <th className="py-2.5 px-3 text-center">Q1</th>
                <th className="py-2.5 px-3 text-center">Q2</th>
                <th className="py-2.5 px-3 text-center">Q3</th>
                <th className="py-2.5 px-3">Active Output</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs tabular-nums">
              {FOUR_BIT_TRUTH_TABLE.map((row, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <tr
                    key={row.pulse}
                    onClick={() => setSelectedIndex(idx)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#0369A1]/8' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {row.pulse === 0 ? 'Initial' : `Pulse ${row.pulse}`}
                    </td>
                    <td className="py-2.5 px-3 font-sans text-slate-600">{row.ori}</td>
                    {row.bits.map((bit, bIdx) => (
                      <td
                        key={bIdx}
                        className={`py-2.5 px-3 text-center font-semibold ${
                          bit === 1 ? 'text-[#047857]' : 'text-slate-400'
                        }`}
                      >
                        {bit}
                      </td>
                    ))}
                    <td className="py-2.5 px-3 font-sans text-slate-700 font-medium">
                      {row.active}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Valid States: <strong className="font-mono text-slate-900 tabular-nums">N = 4</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Total Possible: <strong className="font-mono text-slate-900 tabular-nums">2⁴ = 16</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Unused States:{' '}
            <strong className="font-mono text-[#B45309] tabular-nums">2⁴ − 4 = 12</strong>
          </span>
        </div>
      </div>

      {/* Circular State Transition Graph */}
      <div
        className={`${
          vertical ? '' : 'lg:col-span-5'
        } flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4`}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-900">State Transition Diagram</span>
          <span className="font-mono text-xs text-[#0369A1] tabular-nums">
            Mod-4 Ring
          </span>
        </div>

        <svg
          viewBox="0 0 280 262"
          className="w-full max-h-[220px] h-auto mx-auto select-none"
          role="img"
          aria-label="Circular state transition diagram from 1000 to 0100 to 0010 to 0001 and back to 1000"
        >
          <defs>
            <marker
              id="state-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369A1" />
            </marker>
            <marker
              id="state-arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
            </marker>
          </defs>

          {/* Curved clockwise transition arcs */}
          <path
            d="M 173 48 Q 228 62 236 96"
            fill="none"
            stroke={activeNodeIdx === 0 ? '#0369A1' : '#CBD5E1'}
            strokeWidth={activeNodeIdx === 0 ? 2.4 : 1.6}
            markerEnd={activeNodeIdx === 0 ? 'url(#state-arrow)' : 'url(#state-arrow-muted)'}
          />
          <path
            d="M 236 164 Q 228 198 173 212"
            fill="none"
            stroke={activeNodeIdx === 1 ? '#0369A1' : '#CBD5E1'}
            strokeWidth={activeNodeIdx === 1 ? 2.4 : 1.6}
            markerEnd={activeNodeIdx === 1 ? 'url(#state-arrow)' : 'url(#state-arrow-muted)'}
          />
          <path
            d="M 107 212 Q 52 198 44 164"
            fill="none"
            stroke={activeNodeIdx === 2 ? '#0369A1' : '#CBD5E1'}
            strokeWidth={activeNodeIdx === 2 ? 2.4 : 1.6}
            markerEnd={activeNodeIdx === 2 ? 'url(#state-arrow)' : 'url(#state-arrow-muted)'}
          />
          <path
            d="M 44 96 Q 52 62 107 48"
            fill="none"
            stroke={activeNodeIdx === 3 ? '#0369A1' : '#CBD5E1'}
            strokeWidth={activeNodeIdx === 3 ? 2.4 : 1.6}
            markerEnd={activeNodeIdx === 3 ? 'url(#state-arrow)' : 'url(#state-arrow-muted)'}
          />

          {/* Center label */}
          <text
            x="140"
            y="126"
            textAnchor="middle"
            className="font-sans text-[11px] font-medium"
            fill="#64748B"
          >
            Rising CLK ↑
          </text>
          <text
            x="140"
            y="142"
            textAnchor="middle"
            className="font-mono text-[11px] font-semibold"
            fill="#0F172A"
          >
            1-bit shift right
          </text>

          {/* 4 State Nodes */}
          {states.map((st, idx) => {
            const isActive = activeNodeIdx === idx;
            return (
              <g
                key={st.label}
                onClick={() => setSelectedIndex(idx)}
                className="cursor-pointer"
              >
                <circle
                  cx={st.x}
                  cy={st.y}
                  r="31"
                  fill={isActive ? '#0369A1' : '#F8FAFC'}
                  stroke={isActive ? '#0369A1' : '#94A3B8'}
                  strokeWidth={isActive ? 2.5 : 1.6}
                />
                <text
                  x={st.x}
                  y={st.y + 4}
                  textAnchor="middle"
                  className="font-mono text-[13px] font-semibold"
                  fill={isActive ? '#FFFFFF' : '#0F172A'}
                >
                  {st.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">Lock-Out Risk:</span> Unused states such as{' '}
          <span className="font-mono text-slate-900">0000</span> or{' '}
          <span className="font-mono text-slate-900">1010</span> form isolated loops unless reset via{' '}
          <span className="font-mono text-[#0369A1]">ORI</span> or a NOR self-correcting gate.
        </div>
      </div>
    </div>
  );
}
