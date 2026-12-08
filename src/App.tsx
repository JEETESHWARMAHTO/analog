import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  FileDown,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  UserPen,
  X,
} from 'lucide-react';
import {
  DEFAULT_PRESENTER,
  PresenterInfo,
  SLIDES,
} from './data/presentationData';
import { RingCounterSimulator } from './components/RingCounterSimulator';
import { SlideCanvas } from './components/SlideCanvas';
import { TimingDiagram } from './components/TimingDiagram';
import { VivaPrepView } from './components/VivaPrepView';
import { exportPresentationPdf } from './utils/exportPresentationPdf';

type ActiveTab = 'deck' | 'simulator' | 'overview' | 'viva';

const STORAGE_KEY = 'ring-counter-presenter-v2';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('deck');
  const [currentSlide, setCurrentSlide] = useState<number>(1);
  const [scrollAllSlides, setScrollAllSlides] = useState<boolean>(false);
  const [isPresenting, setIsPresenting] = useState<boolean>(false);
  const [showPresenterEditor, setShowPresenterEditor] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfSaved, setPdfSaved] = useState<boolean>(false);
  const [presenter, setPresenter] = useState<PresenterInfo>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PresenterInfo>;
        return {
          ...DEFAULT_PRESENTER,
          ...parsed,
          members:
            Array.isArray(parsed.members) && parsed.members.length > 0
              ? parsed.members
              : DEFAULT_PRESENTER.members,
        };
      }
    } catch {
      // Ignore storage access errors in restricted iframes
    }
    return DEFAULT_PRESENTER;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(presenter));
    } catch {
      // Ignore storage errors
    }
  }, [presenter]);

  // Keyboard shortcuts for smooth classroom presenting
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape' && isPresenting) {
        setIsPresenting(false);
        return;
      }

      if (activeTab !== 'deck' && !isPresenting) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        setCurrentSlide((s) => Math.min(SLIDES.length, s + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setCurrentSlide((s) => Math.max(1, s - 1));
      } else if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setIsPresenting((p) => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, isPresenting]);

  const currentMeta = SLIDES[currentSlide - 1] ?? SLIDES[0];

  const handleDownloadPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfSaved(false);
    try {
      await exportPresentationPdf(presenter);
      setPdfSaved(true);
      window.setTimeout(() => setPdfSaved(false), 3000);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const openSlideFromOverview = (slideId: number) => {
    setCurrentSlide(slideId);
    setActiveTab('deck');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#13203A]">
      {/* Strict 3-Zone Top Bar Contract (hidden during fullscreen theater mode & print) */}
      {!isPresenting && (
        <header className="no-print sticky top-0 z-30 border-b border-[#E5DFD3] bg-white/95 backdrop-blur-xs">
          <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6 h-16">
            {/* Zone 1: Single text element wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('deck')}
              className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ring Counter Deck
            </button>

            {/* Zone 2: 4 concise single-line text nav links */}
            <nav
              aria-label="Primary navigation"
              className="flex h-full items-center gap-5 sm:gap-7 text-sm font-medium"
            >
              {(
                [
                  ['deck', 'Slide Deck'],
                  ['simulator', 'Simulator'],
                  ['overview', 'All Slides'],
                  ['viva', 'Viva Prep'],
                ] as const
              ).map(([tabId, label]) => {
                const isActive = activeTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setActiveTab(tabId)}
                    className={`relative flex h-full items-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#13203A] font-semibold'
                        : 'text-slate-600 hover:text-[#13203A]'
                    }`}
                  >
                    {label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#13203A]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 primary CTA action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('deck');
                  setIsPresenting(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#13203A] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1F3052] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#13203A]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Present
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Workspace Area (Screen View) */}
      <main className="no-print flex-1">
        {/* Fullscreen Theater Presentation Mode */}
        {isPresenting ? (
          <div className="fixed inset-0 z-50 flex flex-col bg-[#0B1324] p-4 sm:p-6 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-[780px] flex-1 flex-col justify-start py-2">
              <SlideCanvas
                slideNumber={currentSlide}
                presenter={presenter}
                onJumpToViva={() => {
                  setIsPresenting(false);
                  setActiveTab('viva');
                }}
              />
            </div>

            {/* Quiet Bottom Theater Control Bar */}
            <div className="mx-auto mt-4 flex w-full max-w-[780px] flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/95 px-4 py-2.5 text-slate-200 sticky bottom-2">
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="font-mono font-semibold text-white tabular-nums">
                  {currentMeta.number} / {SLIDES.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[220px] sm:max-w-sm text-slate-300">
                  {currentMeta.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentSlide === 1}
                  onClick={() => setCurrentSlide((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap disabled:opacity-40 hover:bg-slate-800"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={currentSlide === SLIDES.length}
                  onClick={() => setCurrentSlide((s) => Math.min(SLIDES.length, s + 1))}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F4A63B] px-3 py-1.5 text-xs font-bold text-[#13203A] whitespace-nowrap disabled:opacity-40 hover:bg-[#e5982e]"
                >
                  Next
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPresenting(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap hover:bg-slate-800 ml-1"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  Exit (Esc)
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 py-6">
            {/* TAB 1: SLIDE DECK STUDIO */}
            {activeTab === 'deck' && (
              <div className="space-y-5">
                {/* Workspace Secondary Toolbar (below header, per Top Bar Contract) */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">
                      Digital &amp; Analog Electronics
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Topic: Ring Counter</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Slide {currentMeta.number} of {SLIDES.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setScrollAllSlides((v) => !v)}
                      aria-pressed={scrollAllSlides}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        scrollAllSlides
                          ? 'border-[#13203A] bg-[#13203A] text-white'
                          : 'border-[#DFD8CA] bg-white text-slate-700 hover:bg-[#F4EFE7]'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      {scrollAllSlides ? 'Single Slide View' : 'Scroll All Vertical'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPresenterEditor((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD8CA] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-[#F4EFE7]"
                    >
                      <UserPen className="h-3.5 w-3.5 text-[#13203A]" />
                      Edit Group Info
                    </button>
                    <button
                      type="button"
                      disabled={isExportingPdf}
                      onClick={handleDownloadPdf}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4A63B] px-3.5 py-1.5 text-xs font-bold text-[#13203A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#e5982e] disabled:opacity-60 cursor-pointer"
                    >
                      {isExportingPdf ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : pdfSaved ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <FileDown className="h-3.5 w-3.5" />
                      )}
                      {isExportingPdf
                        ? 'Generating PDF...'
                        : pdfSaved
                          ? 'PDF Downloaded'
                          : 'Download PDF'}
                    </button>
                  </div>
                </div>

                {/* Inline Group & Presenter Metadata Editor */}
                {showPresenterEditor && (
                  <section
                    aria-label="Edit group members and cover slide details"
                    className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">
                          Customize Group &amp; Cover Slide Details
                        </h2>
                        <p className="text-xs text-slate-500">
                          Update team member names, optional roll numbers, and college details for all slides and PDF export.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPresenterEditor(false)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Close group info editor"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Three Group Members */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {presenter.members.map((member, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2"
                        >
                          <div className="text-[11px] font-semibold text-slate-500">
                            Member {idx + 1}
                          </div>
                          <input
                            type="text"
                            placeholder="Student Name"
                            value={member.name}
                            onChange={(e) =>
                              setPresenter((prev) => ({
                                ...prev,
                                members: prev.members.map((m, i) =>
                                  i === idx ? { ...m, name: e.target.value } : m
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 focus:border-[#1B365D] focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Roll Number (optional)"
                            value={member.rollNumber}
                            onChange={(e) =>
                              setPresenter((prev) => ({
                                ...prev,
                                members: prev.members.map((m, i) =>
                                  i === idx ? { ...m, rollNumber: e.target.value } : m
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-700 focus:border-[#1B365D] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Course / Department / Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="space-y-1 text-xs">
                        <span className="font-medium text-slate-700">Course &amp; Subject</span>
                        <input
                          type="text"
                          value={presenter.course}
                          onChange={(e) =>
                            setPresenter((p) => ({ ...p, course: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:bg-white focus:outline-none"
                        />
                      </label>
                      <label className="space-y-1 text-xs">
                        <span className="font-medium text-slate-700">Department / College</span>
                        <input
                          type="text"
                          value={presenter.institution}
                          onChange={(e) =>
                            setPresenter((p) => ({ ...p, institution: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:bg-white focus:outline-none"
                        />
                      </label>
                      <label className="space-y-1 text-xs">
                        <span className="font-medium text-slate-700">Presentation Date</span>
                        <input
                          type="text"
                          value={presenter.date}
                          onChange={(e) =>
                            setPresenter((p) => ({ ...p, date: e.target.value }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-[#1B365D] focus:bg-white focus:outline-none"
                        />
                      </label>
                    </div>
                  </section>
                )}

                {/* Two-Column Deck Layout: Left Slide Outline Rail + Main Slide Stage */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Left Slide Navigator Rail */}
                  <aside
                    aria-label="Slide list"
                    className="xl:col-span-3 rounded-2xl border border-[#DFD8CA] bg-white p-2.5 flex xl:flex-col gap-1 overflow-x-auto xl:overflow-visible"
                  >
                    {SLIDES.map((s) => {
                      const isActive = s.id === currentSlide;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setCurrentSlide(s.id)}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors shrink-0 xl:shrink cursor-pointer ${
                            isActive
                              ? 'bg-[#13203A] text-white'
                              : 'text-slate-600 hover:bg-[#F4EFE7] hover:text-[#13203A]'
                          }`}
                        >
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              isActive ? 'text-[#F4A63B]' : 'text-slate-400'
                            }`}
                          >
                            {s.number}
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-semibold truncate ${
                                isActive ? 'text-white' : 'text-[#13203A]'
                              }`}
                            >
                              {s.shortTitle}
                            </div>
                            <div
                              className={`text-[11px] truncate hidden xl:block ${
                                isActive ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              {s.section}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </aside>

                  {/* Right Main Vertical Slide Stage + Navigation */}
                  <div className="xl:col-span-9 space-y-5">
                    {scrollAllSlides ? (
                      <div className="flex flex-col items-center gap-8">
                        {SLIDES.map((s) => (
                          <SlideCanvas
                            key={s.id}
                            slideNumber={s.id}
                            presenter={presenter}
                            onJumpToViva={() => setActiveTab('viva')}
                          />
                        ))}
                      </div>
                    ) : (
                      <>
                        <SlideCanvas
                          slideNumber={currentSlide}
                          presenter={presenter}
                          onJumpToViva={() => setActiveTab('viva')}
                        />

                        {/* Vertical Slide Navigation & Progress Bar */}
                        <div className="max-w-[780px] mx-auto flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DFD8CA] bg-white px-4 py-3">
                          <button
                            type="button"
                            disabled={currentSlide === 1}
                            onClick={() => setCurrentSlide((s) => Math.max(1, s - 1))}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD8CA] bg-white px-3.5 py-2 text-xs font-semibold text-[#13203A] whitespace-nowrap disabled:opacity-40 hover:bg-[#F4EFE7]"
                          >
                            <ChevronUp className="h-4 w-4" />
                            Previous Slide
                          </button>

                          {/* Progress track */}
                          <div className="flex-1 max-w-sm flex flex-col items-center gap-1.5">
                            <div className="w-full h-1.5 rounded-full bg-[#E6E0D4] overflow-hidden">
                              <div
                                className="h-full bg-[#13203A] transition-transform duration-200 origin-left"
                                style={{
                                  transform: `scaleX(${currentSlide / SLIDES.length})`,
                                }}
                              />
                            </div>
                            <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                              Slide {currentMeta.number} / {SLIDES.length} · Use ↑ / ↓ keys · F for Fullscreen
                            </span>
                          </div>

                          <button
                            type="button"
                            disabled={currentSlide === SLIDES.length}
                            onClick={() => setCurrentSlide((s) => Math.min(SLIDES.length, s + 1))}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#13203A] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap disabled:opacity-40 hover:bg-[#1F3052]"
                          >
                            Next Slide
                            <ChevronDown className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DEDICATED FULL-WIDTH INTERACTIVE LAB */}
            {activeTab === 'simulator' && (
              <div className="space-y-8">
                <div className="space-y-1 border-b border-slate-200 pb-5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Interactive Laboratory</span>
                    <span aria-hidden="true">·</span>
                    <span>Digital &amp; Analog Electronics</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    Live Ring Counter &amp; Timing Oscilloscope Lab
                  </h1>
                </div>

                <RingCounterSimulator />

                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                  <div className="space-y-0.5">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Synchronized Oscilloscope Timing View
                    </h2>
                    <p className="text-xs text-slate-500">
                      Compare phase lag, output frequency division, and duty cycle between Straight Ring and Johnson modes.
                    </p>
                  </div>
                  <TimingDiagram />
                </div>
              </div>
            )}

            {/* TAB 3: ALL SLIDES OVERVIEW GRID */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>Deck Structure</span>
                      <span aria-hidden="true">·</span>
                      <span>{SLIDES.length} Slides</span>
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                      All Presentation Slides Overview
                    </h1>
                  </div>
                  <button
                    type="button"
                    disabled={isExportingPdf}
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F4A63B] px-4 py-2 text-xs font-bold text-[#13203A] whitespace-nowrap hover:bg-[#e5982e] disabled:opacity-60 cursor-pointer"
                  >
                    {isExportingPdf ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : pdfSaved ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <FileDown className="h-3.5 w-3.5" />
                    )}
                    {isExportingPdf
                      ? 'Generating PDF...'
                      : pdfSaved
                        ? 'PDF Downloaded'
                        : `Download All ${SLIDES.length} Slides (PDF)`}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {SLIDES.map((s) => {
                    const isCurrent = s.id === currentSlide;
                    const isDarkSlide = s.id % 2 === 1;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => openSlideFromOverview(s.id)}
                        className={`group flex flex-col justify-between gap-4 rounded-2xl p-6 text-left transition-all cursor-pointer ${
                          isDarkSlide
                            ? 'bg-[#13203A] text-white hover:bg-[#1A2B4C]'
                            : 'bg-[#F4EFE7] text-[#13203A] border border-[#DFD8CA] hover:bg-[#ECE5D9]'
                        } ${isCurrent ? 'ring-2 ring-[#F4A63B] ring-offset-2 ring-offset-[#F7F5F0]' : ''}`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span
                              className={`font-mono tabular-nums ${
                                isDarkSlide ? 'text-[#F4A63B]' : 'text-[#B86B11]'
                              }`}
                            >
                              Slide {s.number}
                            </span>
                            <span
                              className={`uppercase tracking-wider text-[11px] ${
                                isDarkSlide ? 'text-[#43B8B2]' : 'text-[#2F9E95]'
                              }`}
                            >
                              {s.section}
                            </span>
                          </div>
                          <h2 className="font-display text-lg font-bold leading-snug">
                            {s.title}
                          </h2>
                          <p
                            className={`text-xs leading-relaxed ${
                              isDarkSlide ? 'text-slate-300' : 'text-[#334155]'
                            }`}
                          >
                            {s.objective}
                          </p>
                        </div>

                        <div
                          className={`pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                            isDarkSlide
                              ? 'border-white/10 text-slate-300'
                              : 'border-[#DFD8CA] text-[#5A5347]'
                          }`}
                        >
                          <span>Open slide</span>
                          <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: VIVA Q&A & SELF-CHECK */}
            {activeTab === 'viva' && <VivaPrepView />}
          </div>
        )}
      </main>

      {/* Hidden Print-Only All-Slides Deck for Clean PDF Export */}
      <section className="hidden print-only space-y-6" aria-hidden="true">
        {SLIDES.map((s) => (
          <SlideCanvas
            key={s.id}
            slideNumber={s.id}
            presenter={presenter}
            isPrintView
          />
        ))}
      </section>
    </div>
  );
}
