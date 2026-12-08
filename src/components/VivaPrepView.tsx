import { useState } from 'react';
import { CheckCircle2, ChevronDown, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS, VIVA_QUESTIONS } from '../data/presentationData';

export function VivaPrepView() {
  const [openId, setOpenId] = useState<string | null>(VIVA_QUESTIONS[0].id);
  const [filter, setFilter] = useState<'All' | 'Core' | 'Applied' | 'Design'>('All');
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const filteredQuestions =
    filter === 'All'
      ? VIVA_QUESTIONS
      : VIVA_QUESTIONS.filter((q) => q.difficulty === filter);

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter(
    (q) => answers[q.id] === q.correctIndex
  ).length;

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Exam &amp; Faculty Q&amp;A Readiness</span>
            <span aria-hidden="true">·</span>
            <span>Digital &amp; Analog Electronics</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Viva Questions &amp; Quick Self-Check
          </h1>
        </div>

        {/* Category Filter Tabs */}
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['All', 'Core', 'Applied', 'Design'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Column Split: Viva Accordion + Self-Check Quiz */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Viva Q&A Bank */}
        <div className="lg:col-span-7 space-y-3">
          {filteredQuestions.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        Q{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.difficulty}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {item.question}
                    </div>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#0369A1]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 space-y-2.5">
                    <p className="text-sm text-slate-700 leading-relaxed">{item.answer}</p>
                    {item.formula && (
                      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-[#0369A1]">
                        {item.formula}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: 5-Question Interactive Self-Check */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                5-Question Viva Check
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Score: {correctCount} / {QUIZ_QUESTIONS.length} · Answered {answeredCount} /{' '}
                {QUIZ_QUESTIONS.length}
              </p>
            </div>
            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>

          <div className="space-y-5">
            {QUIZ_QUESTIONS.map((q, qIdx) => {
              const selected = answers[q.id];
              const isAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;

              return (
                <div key={q.id} className="space-y-2">
                  <div className="text-xs font-semibold text-slate-900 leading-snug">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      const showRight = isAnswered && oIdx === q.correctIndex;
                      const showWrong = chosen && !isCorrect;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            showRight
                              ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46] font-medium'
                              : showWrong
                                ? 'border-red-300 bg-red-50 text-red-900 font-medium'
                                : chosen
                                  ? 'border-[#0369A1] bg-[#0369A1]/5 text-slate-900'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>{opt}</span>
                          {showRight && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#047857]" />}
                          {showWrong && <XCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="text-[11px] text-slate-600 leading-relaxed pt-0.5">
                      <span className="font-semibold text-slate-800">
                        {isCorrect ? 'Correct:' : 'Explanation:'}
                      </span>{' '}
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
