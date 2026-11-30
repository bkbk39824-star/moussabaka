import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Tv,
  Volume2,
  X
} from 'lucide-react';
import { ALL_COMPETITIONS } from '../data/allCompetitions';
import { DifficultyLevel, Question, Team } from '../types/competition';
import { LiveStageScoreboard } from './LiveStageScoreboard';
import { ContestantResponseBar } from './ContestantResponseBar';
import {
  playClickSound,
  playCorrectSound,
  playLifelineSound,
  playLockInSound,
  playPointAwardSound,
  playShowIntroSting,
  playTimerEndSound,
  playTimerTickSound,
  playWrongSound,
  speakArabicText,
  startArabicVoiceRecognition,
  stopArabicSpeech
} from '../utils/soundEngine';

interface CompetitionsExplorerProps {
  selectedCompetitionId: string;
  onSelectCompetition: (id: string) => void;
  teams: Team[];
  onAwardPoints: (teamId: string, roundDomain: string, delta: number) => void;
  onQuickAdjustBonus: (teamId: string, delta: number) => void;
  soundMuted: boolean;
  onToggleMute: () => void;
  competitionNumbers?: number[];
  stageHeading?: string;
  embedded?: boolean;
}

type ViewMode = 'interactive' | 'worksheet' | 'answer_key';

const CHOICE_LETTERS = ['أ', 'ب', 'ج', 'د'];
const DEFAULT_QUESTION_SECONDS = 45;

export const CompetitionsExplorer: React.FC<CompetitionsExplorerProps> = ({
  selectedCompetitionId,
  onSelectCompetition,
  teams,
  onAwardPoints,
  onQuickAdjustBonus,
  soundMuted,
  onToggleMute,
  competitionNumbers,
  stageHeading,
  embedded = false
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('interactive');
  const [difficultyFilter, setDifficultyFilter] = useState<'الكل' | DifficultyLevel>('الكل');
  const [activeTeamId, setActiveTeamId] = useState<string>(teams[0]?.id ?? '');
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);

  // TV Broadcast States
  const [suspenseMode, setSuspenseMode] = useState<boolean>(true);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({});
  const [awardedQuestions, setAwardedQuestions] = useState<Record<string, string>>({});
  const [eliminatedByQ, setEliminatedByQ] = useState<Record<string, number[]>>({});
  const [used5050ByComp, setUsed5050ByComp] = useState<Record<string, boolean>>({});
  const [usedExtraTimeByComp, setUsedExtraTimeByComp] = useState<Record<string, boolean>>({});

  // Studio Timer
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_QUESTION_SECONDS);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Rules & Extras
  const [showRulesDrawer, setShowRulesDrawer] = useState<boolean>(false);
  const [showTieBreaker, setShowTieBreaker] = useState<boolean>(false);
  const [showTieBreakerAnswer, setShowTieBreakerAnswer] = useState<boolean>(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Custom Live Question (written or spoken)
  const [showCustomQuestionBox, setShowCustomQuestionBox] = useState(false);
  const [customQuestionText, setCustomQuestionText] = useState('');
  const [customListening, setCustomListening] = useState(false);
  const customRecStopRef = useRef<(() => void) | null>(null);

  const visibleCompetitions = useMemo(() => {
    if (!competitionNumbers || competitionNumbers.length === 0) return ALL_COMPETITIONS;
    return ALL_COMPETITIONS.filter((c) => competitionNumbers.includes(c.number));
  }, [competitionNumbers]);

  const competition = useMemo(
    () =>
      visibleCompetitions.find((c) => c.id === selectedCompetitionId) ??
      visibleCompetitions[0] ??
      ALL_COMPETITIONS[0],
    [selectedCompetitionId, visibleCompetitions]
  );

  const filteredQuestions = useMemo(() => {
    if (difficultyFilter === 'الكل') return competition.questions;
    return competition.questions.filter((q) => q.difficulty === difficultyFilter);
  }, [competition, difficultyFilter]);

  const currentQuestion: Question | undefined =
    filteredQuestions[currentQIndex] ?? filteredQuestions[0];

  // Reset question timer on question change
  useEffect(() => {
    setTimeLeft(DEFAULT_QUESTION_SECONDS);
    setTimerRunning(false);
    stopArabicSpeech();
    setSpeakingId(null);
  }, [currentQuestion?.id]);

  // Countdown ticker
  useEffect(() => {
    if (!timerRunning) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playTimerEndSound();
          return 0;
        }
        if (prev <= 6) {
          playTimerTickSound();
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timeLeft]);

  const handleSpeak = (id: string, textToRead: string) => {
    if (speakingId === id) {
      stopArabicSpeech();
      setSpeakingId(null);
      return;
    }
    speakArabicText(textToRead, {
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null)
    });
  };

  const handleCompetitionChange = (id: string) => {
    playClickSound();
    stopArabicSpeech();
    setSpeakingId(null);
    onSelectCompetition(id);
    setCurrentQIndex(0);
    setShowTieBreakerAnswer(false);
  };

  const handleDifficultyChange = (diff: 'الكل' | DifficultyLevel) => {
    playClickSound();
    setDifficultyFilter(diff);
    setCurrentQIndex(0);
  };

  const handleSelectChoice = (question: Question, choiceIdx: number) => {
    const isRevealed = Boolean(revealedQuestions[question.id]);
    if (isRevealed) return;
    const eliminated = eliminatedByQ[question.id] ?? [];
    if (eliminated.includes(choiceIdx)) return;

    setSelectedAnswers((prev) => ({ ...prev, [question.id]: choiceIdx }));
    setTimerRunning(false);

    if (suspenseMode) {
      playLockInSound();
    } else {
      setRevealedQuestions((prev) => ({ ...prev, [question.id]: true }));
      if (choiceIdx === question.correctIndex) {
        playCorrectSound();
      } else {
        playWrongSound();
      }
    }
  };

  const handleRevealLockedChoice = (question: Question) => {
    const chosenIdx = selectedAnswers[question.id];
    setRevealedQuestions((prev) => ({ ...prev, [question.id]: true }));
    setTimerRunning(false);
    if (chosenIdx === question.correctIndex) {
      playCorrectSound();
    } else {
      playWrongSound();
    }
  };

  const handleUse5050 = (question: Question) => {
    if (used5050ByComp[competition.id] || revealedQuestions[question.id]) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    // Deterministic or varied pick of 2 wrong indices
    const first = wrongIndices[0];
    const second = wrongIndices[wrongIndices.length - 1];
    playLifelineSound();
    setEliminatedByQ((prev) => ({ ...prev, [question.id]: [first, second] }));
    setUsed5050ByComp((prev) => ({ ...prev, [competition.id]: true }));
  };

  const handleUseExtraTime = () => {
    if (usedExtraTimeByComp[competition.id]) return;
    playLifelineSound();
    setTimeLeft((t) => t + 15);
    setUsedExtraTimeByComp((prev) => ({ ...prev, [competition.id]: true }));
  };

  const handleAwardCurrentQuestion = (question: Question) => {
    if (!activeTeamId || awardedQuestions[question.id]) return;
    playPointAwardSound();
    onAwardPoints(activeTeamId, competition.domain, question.points);
    const teamName = teams.find((t) => t.id === activeTeamId)?.name ?? 'الفريق';
    setAwardedQuestions((prev) => ({ ...prev, [question.id]: teamName }));
  };

  const handleResetProgress = () => {
    playClickSound();
    stopArabicSpeech();
    setSpeakingId(null);
    setSelectedAnswers({});
    setRevealedQuestions({});
    setAwardedQuestions({});
    setEliminatedByQ({});
    setUsed5050ByComp({});
    setUsedExtraTimeByComp({});
    setCurrentQIndex(0);
    setShowTieBreakerAnswer(false);
    setTimeLeft(DEFAULT_QUESTION_SECONDS);
    setTimerRunning(false);
  };

  const toggleCustomQuestionMic = () => {
    playClickSound();
    if (customListening) {
      customRecStopRef.current?.();
      customRecStopRef.current = null;
      setCustomListening(false);
      return;
    }
    setCustomListening(true);
    const stopFn = startArabicVoiceRecognition({
      lang: 'ar-SA',
      onResult: (transcript) => setCustomQuestionText(transcript),
      onError: () => setCustomListening(false),
      onEnd: () => setCustomListening(false)
    });
    if (!stopFn) setCustomListening(false);
    else customRecStopRef.current = stopFn;
  };

  const activeTeamName = teams.find((t) => t.id === activeTeamId)?.name ?? 'الفريق';

  return (
    <div className={embedded ? 'space-y-5' : 'mx-auto max-w-[1280px] px-4 sm:px-6 py-6 space-y-5'}>
      {/* 1. TV Contestant Podium Scoreboard */}
      <LiveStageScoreboard
        teams={teams}
        activeTeamId={activeTeamId}
        onSelectActiveTeam={setActiveTeamId}
        onQuickAdjustPoints={onQuickAdjustBonus}
        soundMuted={soundMuted}
        onToggleMute={onToggleMute}
      />

      {/* 2. Competitions Horizontal Studio Selector */}
      <section className="rounded-xl border border-[#263B61] bg-[#0B1528] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <Tv className="h-4 w-4 text-[#E5B84B]" />
            <span className="font-semibold text-[#F8FAFC]">
              {stageHeading ?? `جولات البرنامج التلفزيوني (${visibleCompetitions.length} مسابقات)`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{visibleCompetitions.length * 15} سؤالاً متدرجاً + {visibleCompetitions.length} تحديات لكسر التعادل</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playShowIntroSting();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#E5B84B]/10 px-3 py-1.5 text-xs font-semibold text-[#E5B84B] hover:bg-[#E5B84B]/20 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>لحن شارة المسابقة</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRulesDrawer((s) => !s)}
              className="inline-flex items-center gap-1 rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-[#FFFFFF] whitespace-nowrap cursor-pointer"
            >
              <span>قواعد المسابقة</span>
              {showRulesDrawer ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div
          className={`grid gap-2 ${
            visibleCompetitions.length === 5
              ? 'grid-cols-2 sm:grid-cols-5'
              : 'grid-cols-2 sm:grid-cols-5'
          }`}
        >
          {visibleCompetitions.map((comp) => {
            const isSelected = comp.id === competition.id;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => handleCompetitionChange(comp.id)}
                className={`rounded-lg border px-3 py-2 text-right transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#E5B84B] bg-[#162747] text-[#E5B84B]'
                    : 'border-[#1E3256] bg-[#0F1D36] text-[#CBD5E1] hover:border-[#3B5584] hover:text-[#FFFFFF]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="font-mono font-bold tabular-nums">
                    {comp.number < 10 ? `0${comp.number}` : comp.number}
                  </span>
                  <span className="font-mono opacity-75 tabular-nums">{comp.questions.length} س</span>
                </div>
                <p className="mt-0.5 text-xs font-semibold truncate">{comp.domain}</p>
              </button>
            );
          })}
        </div>

        {showRulesDrawer && (
          <div className="rounded-lg border border-[#263B61] bg-[#101D36] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#E5B84B]">
                {competition.title} — طريقة اللعب وقواعد المشاركة
              </p>
              <ul className="space-y-1 text-[#CBD5E1] list-disc list-inside leading-relaxed">
                {competition.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-[#34D399]">نظام التنقيط المعتمد</p>
              <p className="text-[#CBD5E1] leading-relaxed">{competition.scoringSummary}</p>
              <p className="text-[#94A3B8]">{competition.description}</p>
            </div>
          </div>
        )}

        {/* Mode Switcher & Difficulty Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1E3256]">
          <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#081020] p-1 border border-[#1E3256]">
            <button
              type="button"
              onClick={() => setViewMode('interactive')}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'interactive'
                  ? 'bg-[#E5B84B] text-[#081020]'
                  : 'text-[#94A3B8] hover:text-[#FFFFFF]'
              }`}
            >
              شاشة البث التلفزيوني
            </button>
            <button
              type="button"
              onClick={() => setViewMode('worksheet')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'worksheet'
                  ? 'bg-[#E5B84B] text-[#081020] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#FFFFFF]'
              }`}
            >
              ورقة الأسئلة (دون إجابات)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('answer_key')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'answer_key'
                  ? 'bg-[#E5B84B] text-[#081020] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#FFFFFF]'
              }`}
            >
              مفتاح الإجابات المنفصل
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-md border border-[#1E3256] bg-[#081020] p-1">
              {(['الكل', 'سهل', 'متوسط', 'صعب'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => handleDifficultyChange(diff)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    difficultyFilter === diff
                      ? 'bg-[#162747] text-[#E5B84B] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#FFFFFF]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#263B61] bg-[#101D36] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-[#FFFFFF] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>تصفير الجولة</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. MAIN TV BROADCAST STUDIO STAGE */}
      {viewMode === 'interactive' && currentQuestion && (
        <section className="relative overflow-hidden rounded-2xl border border-[#E5B84B]/35 bg-[#081020]">
          {/* Studio Architectural Backdrop Image + Measured Scrim */}
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/src/assets/images/tv_quiz_studio_stage_1795940427589.jpg"
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#081020]/80 via-[#081020]/90 to-[#081020]" />
          </div>

          <div className="relative z-10 p-5 sm:p-8 space-y-6">
            {/* Stage Top Broadcast Header: Title + Timer + Mode Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#263B61] pb-5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5B84B]">
                  <span className="font-semibold">المسابقة {competition.number}</span>
                  <span aria-hidden="true">·</span>
                  <span>{competition.domain}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#CBD5E1]">الفريق على المنصة: {activeTeamName}</span>
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                  {competition.title}
                </h1>
              </div>

              {/* Studio Countdown Clock + Controls */}
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#263B61] bg-[#0B1528]/95 px-4 py-2.5">
                <div className="flex items-center gap-2.5 pl-3 border-l border-[#1E3256]">
                  <Clock
                    className={`h-5 w-5 ${
                      timeLeft <= 5
                        ? 'text-[#EF4444]'
                        : timeLeft <= 15
                        ? 'text-[#F59E0B]'
                        : 'text-[#E5B84B]'
                    }`}
                  />
                  <span
                    className={`font-mono text-3xl font-bold tabular-nums ${
                      timeLeft <= 5
                        ? 'text-[#F87171]'
                        : timeLeft <= 15
                        ? 'text-[#FBBF24]'
                        : 'text-[#FFFFFF]'
                    }`}
                  >
                    {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                  </span>
                  <span className="text-xs text-[#94A3B8]">ث</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setTimerRunning((r) => !r);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-3.5 py-1.5 text-xs font-semibold text-[#081020] hover:bg-[#F3CA63] whitespace-nowrap cursor-pointer"
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{timerRunning ? 'إيقاف المؤقت' : 'بدء الوقت'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setTimerRunning(false);
                    setTimeLeft(DEFAULT_QUESTION_SECONDS);
                  }}
                  aria-label="إعادة ضبط المؤقت"
                  className="rounded-md border border-[#2C426B] bg-[#101D36] p-1.5 text-[#CBD5E1] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 15-Step Broadcast Question Ladder */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {filteredQuestions.map((q, idx) => {
                  const isAnswered = Boolean(revealedQuestions[q.id]);
                  const isCorrectlyDone =
                    isAnswered && selectedAnswers[q.id] === q.correctIndex;
                  const isActive = idx === currentQIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setCurrentQIndex(idx);
                      }}
                      className={`h-8 min-w-[34px] px-2 rounded-md font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#E5B84B] text-[#081020] font-bold'
                          : isCorrectlyDone
                          ? 'bg-[#064E3B] text-[#34D399] border border-[#10B981]/50'
                          : isAnswered
                          ? 'bg-[#162747] text-[#94A3B8] border border-[#2C426B]'
                          : 'bg-[#0F1D36] text-[#CBD5E1] border border-[#1E3256] hover:border-[#E5B84B]/50'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* TV Suspense Lock-In Switch */}
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setSuspenseMode((s) => !s);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                  suspenseMode
                    ? 'border-[#E5B84B]/60 bg-[#E5B84B]/15 text-[#E5B84B]'
                    : 'border-[#2C426B] bg-[#0F1D36] text-[#94A3B8]'
                }`}
              >
                <span>
                  {suspenseMode ? 'وضع التشويق التلفزيوني: مفعّل (تثبيت ثم كشف)' : 'وضع التشويق: فوري'}
                </span>
              </button>
            </div>

            {/* TV Lifelines & Audio Reader Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#263B61] bg-[#0B1528]/90 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#94A3B8] ml-1">وسائل المساعدة:</span>

                <button
                  type="button"
                  disabled={
                    Boolean(used5050ByComp[competition.id]) ||
                    Boolean(revealedQuestions[currentQuestion.id])
                  }
                  onClick={() => handleUse5050(currentQuestion)}
                  className="rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-1.5 text-xs font-semibold text-[#E5B84B] hover:border-[#E5B84B] disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {used5050ByComp[competition.id] ? '50:50 (مستخدمة)' : '50:50 حذف إجابتين'}
                </button>

                <button
                  type="button"
                  disabled={Boolean(usedExtraTimeByComp[competition.id])}
                  onClick={handleUseExtraTime}
                  className="rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-1.5 text-xs font-semibold text-[#34D399] hover:border-[#34D399] disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {usedExtraTimeByComp[competition.id] ? '+15 ث (مستخدمة)' : 'تمديد الوقت (+15 ث)'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const eliminated = eliminatedByQ[currentQuestion.id] ?? [];
                  const visibleOpts = currentQuestion.options
                    .map((o, i) =>
                      eliminated.includes(i) ? null : `${CHOICE_LETTERS[i]}: ${o}`
                    )
                    .filter(Boolean)
                    .join('، ');
                  handleSpeak(
                    currentQuestion.id,
                    `${currentQuestion.prompt}. الاختيارات هي: ${visibleOpts}`
                  );
                }}
                className={`inline-flex items-center gap-1.5 rounded-md border px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  speakingId === currentQuestion.id
                    ? 'border-[#10B981] bg-[#10B981] text-[#081020]'
                    : 'border-[#E5B84B]/60 bg-[#101D36] text-[#E5B84B] hover:bg-[#162747]'
                }`}
              >
                {speakingId === currentQuestion.id ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>إيقاف القراءة</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>استمع للسؤال والخيارات</span>
                  </>
                )}
              </button>
            </div>

            {/* CENTER BROADCAST QUESTION SLATE */}
            <div className="rounded-xl border border-[#E5B84B]/50 bg-gradient-to-b from-[#132340]/95 to-[#0B1528]/95 px-6 py-8 sm:px-10 sm:py-10 text-center space-y-4">
              <div className="flex items-center justify-center gap-2 text-xs text-[#E5B84B] font-medium">
                <span className="font-mono tabular-nums">
                  السؤال {currentQIndex + 1} من {filteredQuestions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>المستوى: {currentQuestion.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-bold tabular-nums">
                  {currentQuestion.points} {currentQuestion.points === 1 ? 'نقطة' : 'نقاط'}
                </span>
              </div>

              <h2 className="mx-auto max-w-3xl font-serif text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.6] text-[#FFFFFF] whitespace-pre-line [text-wrap:balance]">
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* 2x2 ILLUMINATED TV ANSWER PLATES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuestion.options.map((opt, idx) => {
                const isRevealed = Boolean(revealedQuestions[currentQuestion.id]);
                const chosenIdx = selectedAnswers[currentQuestion.id];
                const isChosen = chosenIdx === idx;
                const isCorrect = currentQuestion.correctIndex === idx;
                const isEliminated = (eliminatedByQ[currentQuestion.id] ?? []).includes(idx);

                let plateClasses =
                  'border-[#2C426B] bg-[#101D36]/95 text-[#F8FAFC] hover:border-[#E5B84B] hover:bg-[#162747]';
                let letterClasses = 'bg-[#081020] text-[#E5B84B] border-[#E5B84B]/40';

                if (isEliminated && !isRevealed) {
                  plateClasses =
                    'border-[#1E3256] bg-[#081020]/50 text-[#475569] opacity-30 pointer-events-none';
                  letterClasses = 'bg-[#081020] text-[#475569] border-[#1E3256]';
                } else if (!isRevealed && isChosen) {
                  // Suspense lock-in state
                  plateClasses =
                    'border-[#F59E0B] bg-[#78350F]/45 text-[#FEF3C7]';
                  letterClasses = 'bg-[#F59E0B] text-[#081020] border-[#F59E0B]';
                } else if (isRevealed) {
                  if (isCorrect) {
                    plateClasses =
                      'border-[#10B981] bg-[#064E3B]/80 text-[#ECFDF5]';
                    letterClasses = 'bg-[#10B981] text-[#081020] border-[#10B981]';
                  } else if (isChosen && !isCorrect) {
                    plateClasses =
                      'border-[#EF4444] bg-[#7F1D1D]/75 text-[#FEF2F2]';
                    letterClasses = 'bg-[#EF4444] text-[#FFFFFF] border-[#EF4444]';
                  } else {
                    plateClasses =
                      'border-[#1E3256] bg-[#0B1528]/70 text-[#94A3B8] opacity-65';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isEliminated && !isRevealed}
                    onClick={() => handleSelectChoice(currentQuestion, idx)}
                    className={`flex items-center justify-between gap-4 rounded-xl border-2 px-5 py-4 min-h-[74px] text-right transition-all duration-150 cursor-pointer ${plateClasses}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border font-serif text-lg font-bold shrink-0 ${letterClasses}`}
                      >
                        {CHOICE_LETTERS[idx]}
                      </span>
                      <span className="text-base sm:text-lg font-medium leading-snug">
                        {opt}
                      </span>
                    </div>

                    {!isRevealed && isChosen && (
                      <span className="text-xs font-bold text-[#FBBF24] whitespace-nowrap shrink-0">
                        مثبّت
                      </span>
                    )}
                    {isRevealed && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#34D399] whitespace-nowrap shrink-0">
                        <Check className="h-4 w-4" />
                        <span>صحيح</span>
                      </span>
                    )}
                    {isRevealed && isChosen && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FCA5A5] whitespace-nowrap shrink-0">
                        <X className="h-4 w-4" />
                        <span>خطأ</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Suspense Lock-In Reveal CTA */}
            {suspenseMode &&
              selectedAnswers[currentQuestion.id] !== undefined &&
              !revealedQuestions[currentQuestion.id] && (
                <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-[#F59E0B]/50 bg-[#78350F]/30 p-4">
                  <span className="text-sm font-semibold text-[#FDE68A]">
                    تم تثبيت الاختيار ({CHOICE_LETTERS[selectedAnswers[currentQuestion.id]]}) لصالح فريق «{activeTeamName}»
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRevealLockedChoice(currentQuestion)}
                    className="rounded-md bg-[#E5B84B] px-6 py-2.5 text-sm font-bold text-[#081020] hover:bg-[#F3CA63] whitespace-nowrap cursor-pointer"
                  >
                    كشف النتيجة النهائية
                  </button>
                </div>
              )}

            {/* Revealed Explanation & Award Points */}
            {revealedQuestions[currentQuestion.id] && (
              <div className="rounded-xl border border-[#10B981]/40 bg-[#064E3B]/30 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#34D399]">التفسير اللغوي والعلمي:</p>
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeak(`exp-${currentQuestion.id}`, currentQuestion.explanation)
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#E5B84B] hover:underline cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{speakingId === `exp-${currentQuestion.id}` ? 'إيقاف' : 'استمع للتفسير'}</span>
                  </button>
                </div>
                <p className="text-sm sm:text-base text-[#F8FAFC] leading-relaxed">
                  {currentQuestion.explanation}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#10B981]/25">
                  {awardedQuestions[currentQuestion.id] ? (
                    <p className="text-xs font-bold text-[#34D399]">
                      تم اعتماد {currentQuestion.points} نقاط لصالح فريق «{awardedQuestions[currentQuestion.id]}» في لوحة النقاط.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAwardCurrentQuestion(currentQuestion)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#081020] hover:bg-[#34D399] whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>
                        منح {currentQuestion.points}{' '}
                        {currentQuestion.points === 1 ? 'نقطة' : 'نقاط'} لفريق «{activeTeamName}»
                      </span>
                    </button>
                  )}

                  {currentQIndex < filteredQuestions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setCurrentQIndex((i) => i + 1);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-5 py-2.5 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] whitespace-nowrap cursor-pointer"
                    >
                      <span>السؤال التالي</span>
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Contestant Write / Voice Answer Console */}
            <ContestantResponseBar
              resetKey={currentQuestion.id}
              expectedAnswer={currentQuestion.options[currentQuestion.correctIndex]}
              label="إجابة المتسابق بالكتابة أو النطق الصوتي عبر الميكروفون:"
              onCorrectDetected={() => {
                setRevealedQuestions((prev) => ({ ...prev, [currentQuestion.id]: true }));
              }}
            />

            {/* Stage Footer Navigation & Extra Tools */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1E3256]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentQIndex === 0}
                  onClick={() => {
                    playClickSound();
                    setCurrentQIndex((i) => Math.max(0, i - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#2C426B] bg-[#101D36] px-4 py-2 text-xs font-medium text-[#F8FAFC] disabled:opacity-40 hover:border-[#E5B84B] cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>السؤال السابق</span>
                </button>
                <button
                  type="button"
                  disabled={currentQIndex >= filteredQuestions.length - 1}
                  onClick={() => {
                    playClickSound();
                    setCurrentQIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-[#2C426B] bg-[#101D36] px-4 py-2 text-xs font-medium text-[#F8FAFC] disabled:opacity-40 hover:border-[#E5B84B] cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>السؤال التالي</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setShowTieBreaker((s) => !s);
                  }}
                  className={`rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    showTieBreaker
                      ? 'border-[#E5B84B] bg-[#E5B84B]/15 text-[#E5B84B]'
                      : 'border-[#2C426B] bg-[#101D36] text-[#CBD5E1] hover:text-[#FFFFFF]'
                  }`}
                >
                  جولة كسر التعادل ({competition.tieBreaker.points} ن)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setShowCustomQuestionBox((s) => !s);
                  }}
                  className={`rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    showCustomQuestionBox
                      ? 'border-[#E5B84B] bg-[#E5B84B]/15 text-[#E5B84B]'
                      : 'border-[#2C426B] bg-[#101D36] text-[#CBD5E1] hover:text-[#FFFFFF]'
                  }`}
                >
                  ركن السؤال الحر
                </button>
              </div>
            </div>

            {/* Tie-Breaker Drawer */}
            {showTieBreaker && (
              <div className="rounded-xl border border-[#E5B84B]/40 bg-[#0B1528] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#E5B84B]">
                    تحدي كسر التعادل الإضافي · {competition.tieBreaker.points} نقاط
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        handleSpeak(`tb-${competition.id}`, competition.tieBreaker.prompt)
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#E5B84B] hover:underline cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>{speakingId === `tb-${competition.id}` ? 'إيقاف' : 'استمع للتحدي'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setShowTieBreakerAnswer((s) => !s);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399] hover:underline cursor-pointer"
                    >
                      {showTieBreakerAnswer ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>إخفاء الجواب</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>كشف الجواب النموذجي</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <p className="font-serif text-xl font-bold text-[#FFFFFF]">
                  {competition.tieBreaker.prompt}
                </p>

                <ContestantResponseBar
                  resetKey={`tb-${competition.id}`}
                  expectedAnswer={competition.tieBreaker.answer}
                  label="إجابة المتسابق في كسر التعادل (كتابةً أو نطقاً):"
                />

                {showTieBreakerAnswer && (
                  <div className="pt-3 border-t border-[#1E3256] text-sm text-[#34D399] space-y-1">
                    <p className="font-bold">{competition.tieBreaker.answer}</p>
                    <p className="text-xs text-[#CBD5E1]">{competition.tieBreaker.explanation}</p>
                  </div>
                )}
              </div>
            )}

            {/* Custom Live Question Writer & Voice Dictation */}
            {showCustomQuestionBox && (
              <div className="rounded-xl border border-[#263B61] bg-[#0B1528] p-5 space-y-3">
                <p className="text-xs font-semibold text-[#E5B84B]">
                  ركن السؤال الحر (كتابة سؤال جديد أو إملاؤه عبر الميكروفون لقراءته على المنصة)
                </p>
                <textarea
                  rows={2}
                  value={customQuestionText}
                  onChange={(e) => setCustomQuestionText(e.target.value)}
                  placeholder="اكتب سؤالاً جديداً أو اضغط زر الميكروفون لنطق السؤال..."
                  className="w-full rounded-md border border-[#2C426B] bg-[#101D36] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#E5B84B] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleCustomQuestionMic}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                      customListening
                        ? 'border-[#EF4444] bg-[#EF4444] text-[#FFFFFF]'
                        : 'border-[#2C426B] bg-[#101D36] text-[#F8FAFC] hover:border-[#E5B84B]'
                    }`}
                  >
                    {customListening ? (
                      <>
                        <MicOff className="h-3.5 w-3.5" />
                        <span>جاري النطق... إيقاف</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3.5 w-3.5 text-[#E5B84B]" />
                        <span>انطق بالسؤال</span>
                      </>
                    )}
                  </button>

                  {customQuestionText.trim() && (
                    <button
                      type="button"
                      onClick={() => handleSpeak('custom-q', customQuestionText)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>
                        {speakingId === 'custom-q' ? 'إيقاف القراءة' : 'استماع للسؤال بصوت عالٍ'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* MODE 2: Clean Question Sheet WITHOUT Answers */}
      {viewMode === 'worksheet' && (
        <section className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#1E3256] pb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
                ورقة أسئلة المتسابقين — {competition.domain}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                نسخة خالية من الإجابات مخصصة للعرض أمام الفرق أو للتطبيق المباشر
              </p>
            </div>
            <span className="font-mono text-xs text-[#E5B84B] tabular-nums">
              {filteredQuestions.length} سؤالاً
            </span>
          </div>

          <div className="space-y-6">
            {filteredQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="border-b border-[#1E3256] pb-5 last:border-b-0 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span>
                    السؤال {idx + 1} · {q.difficulty}
                  </span>
                  <span className="font-mono text-[#E5B84B] tabular-nums">{q.points} ن</span>
                </div>
                <p className="font-serif text-lg font-bold text-[#F8FAFC] whitespace-pre-line">
                  {q.prompt}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#CBD5E1]">
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      className="rounded-lg border border-[#1E3256] bg-[#0B1528] px-3 py-2"
                    >
                      <span className="font-mono text-xs text-[#E5B84B] ml-2">
                        {CHOICE_LETTERS[optIdx]})
                      </span>
                      {opt}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[#E5B84B]/30 bg-[#0B1528] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#E5B84B]">
              تحدي كسر التعادل (5 نقاط)
            </p>
            <p className="font-serif text-base font-bold text-[#FFFFFF]">
              {competition.tieBreaker.prompt}
            </p>
          </div>
        </section>
      )}

      {/* MODE 3: Separate Answer Key with Explanations */}
      {viewMode === 'answer_key' && (
        <section className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#1E3256] pb-4">
            <h2 className="font-serif text-2xl font-bold text-[#34D399]">
              مفتاح الإجابات المنفصل — {competition.domain}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              مرجع لجنة التحكيم والتصحيح يتضمن الجواب الصحيح والتعليل اللغوي والعلمي
            </p>
          </div>

          <div className="space-y-4">
            {filteredQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-lg border border-[#1E3256] bg-[#0B1528] p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span>
                    السؤال {idx + 1} · {q.difficulty} · {q.points} ن
                  </span>
                  <span className="font-semibold text-[#34D399]">
                    الاختيار الصحيح: ({CHOICE_LETTERS[q.correctIndex]})
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  {q.options[q.correctIndex]}
                </p>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  التفسير: {q.explanation}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[#10B981]/40 bg-[#064E3B]/25 p-5 space-y-2">
            <p className="text-xs font-semibold text-[#34D399]">
              الجواب النموذجي لتحدي كسر التعادل:
            </p>
            <p className="text-sm font-semibold text-[#FFFFFF]">
              {competition.tieBreaker.answer}
            </p>
            <p className="text-xs text-[#CBD5E1]">{competition.tieBreaker.explanation}</p>
          </div>
        </section>
      )}
    </div>
  );
};
