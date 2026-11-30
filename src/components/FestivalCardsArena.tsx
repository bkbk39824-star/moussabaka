import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Square,
  Volume2
} from 'lucide-react';
import { FESTIVAL_TRACKS } from '../data/festivalChallenges';
import { FestivalCard, FestivalTrackId, Team } from '../types/competition';
import { LiveStageScoreboard } from './LiveStageScoreboard';
import { ContestantResponseBar } from './ContestantResponseBar';
import {
  playClickSound,
  playFanfareSound,
  playLifelineSound,
  playPointAwardSound,
  playTimerEndSound,
  playTimerTickSound,
  speakArabicText,
  stopArabicSpeech
} from '../utils/soundEngine';

interface FestivalCardsArenaProps {
  teams: Team[];
  initialTrackId?: FestivalTrackId;
  onAwardBonus: (teamId: string, delta: number) => void;
  onOpenPrintFestivalCards: (mode: 'cards' | 'answers') => void;
  soundMuted: boolean;
  onToggleMute: () => void;
}

export const FestivalCardsArena: React.FC<FestivalCardsArenaProps> = ({
  teams,
  initialTrackId = 'hard_riddles',
  onAwardBonus,
  onOpenPrintFestivalCards,
  soundMuted,
  onToggleMute
}) => {
  const [selectedTrackId, setSelectedTrackId] = useState<FestivalTrackId>(initialTrackId);
  const [viewMode, setViewMode] = useState<'stage' | 'deck' | 'separate_answers'>('stage');
  const [cardIdx, setCardIdx] = useState<number>(0);
  const [activeTeamId, setActiveTeamId] = useState<string>(teams[0]?.id ?? '');

  const [showClue, setShowClue] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [awardedCards, setAwardedCards] = useState<Record<string, string>>({});
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeTrack = useMemo(
    () => FESTIVAL_TRACKS.find((t) => t.id === selectedTrackId) ?? FESTIVAL_TRACKS[0],
    [selectedTrackId]
  );

  const currentCard: FestivalCard = activeTrack.cards[cardIdx] ?? activeTrack.cards[0];

  const [timeLeft, setTimeLeft] = useState<number>(currentCard.timeLimitSeconds);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    setSelectedTrackId(initialTrackId);
    setCardIdx(0);
    setShowClue(false);
    setShowAnswer(false);
    setTimerRunning(false);
    stopArabicSpeech();
    setIsSpeaking(false);
  }, [initialTrackId]);

  useEffect(() => {
    setTimeLeft(currentCard.timeLimitSeconds);
    setTimerRunning(false);
    setShowClue(false);
    setShowAnswer(false);
    stopArabicSpeech();
    setIsSpeaking(false);
  }, [currentCard.id, currentCard.timeLimitSeconds]);

  useEffect(() => {
    if (!timerRunning) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const timer = window.setInterval(() => {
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
    return () => window.clearInterval(timer);
  }, [timerRunning, timeLeft]);

  const handleTrackChange = (trackId: FestivalTrackId) => {
    playClickSound();
    stopArabicSpeech();
    setIsSpeaking(false);
    setSelectedTrackId(trackId);
    setCardIdx(0);
    setShowClue(false);
    setShowAnswer(false);
    setTimerRunning(false);
  };

  const handleAwardCardPoints = (card: FestivalCard) => {
    if (!activeTeamId || awardedCards[card.id]) return;
    if (card.cardNumber === 50) {
      playFanfareSound();
    } else {
      playPointAwardSound();
    }
    onAwardBonus(activeTeamId, card.points);
    const teamName = teams.find((t) => t.id === activeTeamId)?.name ?? 'الفريق';
    setAwardedCards((prev) => ({ ...prev, [card.id]: teamName }));
  };

  const handleSpeakCard = (text: string) => {
    if (isSpeaking) {
      stopArabicSpeech();
      setIsSpeaking(false);
      return;
    }
    speakArabicText(text, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false)
    });
  };

  return (
    <div className="space-y-6">
      <LiveStageScoreboard
        teams={teams}
        activeTeamId={activeTeamId}
        onSelectActiveTeam={setActiveTeamId}
        onQuickAdjustPoints={onAwardBonus}
        soundMuted={soundMuted}
        onToggleMute={onToggleMute}
      />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-[#1E3256] pb-5">
        <div>
          <p className="text-xs font-medium text-[#E5B84B]">
            بطاقات المهرجان الاحترافي · 50 تحدياً متقدماً غير مكرر
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
            شاشة التحدي النخبوي والجولة النهائية الكبرى
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            عرض مسرحي مباشر مع عداد زمني، نطق صوتي، وإمكانية الكتابة أو الإجابة عبر الميكروفون.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenPrintFestivalCards('cards')}
            className="inline-flex items-center gap-2 rounded-md border border-[#2C426B] bg-[#101D36] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#E5B84B] whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-4 w-4 text-[#E5B84B]" />
            <span>طباعة البطاقات (بدون إجابات)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPrintFestivalCards('answers')}
            className="inline-flex items-center gap-2 rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة ملف الإجابات المنفصل</span>
          </button>
        </div>
      </div>

      {/* 5 Festival Tracks Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {FESTIVAL_TRACKS.map((track) => {
          const isSelected = track.id === activeTrack.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => handleTrackChange(track.id)}
              className={`rounded-lg border p-4 text-right transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#E5B84B] bg-[#162747] text-[#E5B84B]'
                  : track.isGrandFinal
                  ? 'border-[#E5B84B]/40 bg-[#0F1D36] text-[#F8FAFC] hover:border-[#E5B84B]'
                  : 'border-[#1E3256] bg-[#0B1528] text-[#CBD5E1] hover:border-[#3B5584]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[#E5B84B] tabular-nums">
                  المسار 0{track.number}
                </span>
                <span className="font-mono text-[#94A3B8] tabular-nums">10 بطاقات</span>
              </div>
              <p className="mt-1.5 text-sm font-bold leading-snug">{track.title}</p>
            </button>
          );
        })}
      </div>

      {/* Track Info + Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-[#263B61] bg-[#0B1528] px-6 py-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#FFFFFF]">{activeTrack.title}</h2>
          <p className="text-xs text-[#94A3B8]">{activeTrack.description}</p>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-[#081020] border border-[#1E3256] p-1 shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('stage')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'stage'
                ? 'bg-[#E5B84B] text-[#081020] font-semibold'
                : 'text-[#94A3B8] hover:text-[#FFFFFF]'
            }`}
          >
            شاشة العرض المسرحي
          </button>
          <button
            type="button"
            onClick={() => setViewMode('deck')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'deck'
                ? 'bg-[#E5B84B] text-[#081020] font-semibold'
                : 'text-[#94A3B8] hover:text-[#FFFFFF]'
            }`}
          >
            بطاقات المسار (10)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('separate_answers')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              viewMode === 'separate_answers'
                ? 'bg-[#E5B84B] text-[#081020] font-semibold'
                : 'text-[#94A3B8] hover:text-[#FFFFFF]'
            }`}
          >
            ملف الإجابات المنفصل
          </button>
        </div>
      </div>

      {/* VIEW 1: TV STAGE PROJECTOR MODE */}
      {viewMode === 'stage' && (
        <section className="relative overflow-hidden rounded-2xl border border-[#E5B84B]/40 bg-[#081020]">
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/src/assets/images/tv_quiz_studio_stage_1795940427589.jpg"
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#081020]/80 via-[#081020]/92 to-[#081020]" />
          </div>

          <div className="relative z-10">
            {/* Stage Top Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#263B61] bg-[#0B1528]/90 px-6 py-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#CBD5E1]">
                <span className="font-mono font-bold text-[#E5B84B] tabular-nums">
                  بطاقة {currentCard.cardNumber} / 50
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentCard.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{currentCard.skillFocus}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#34D399]">
                  المستوى: {currentCard.difficulty}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-sm font-bold text-[#E5B84B] tabular-nums">
                  {currentCard.points} نقاط
                </span>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6 sm:p-10 space-y-7">
              {/* Timer & Controls Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3256] pb-5">
                <div className="flex items-center gap-3">
                  <Clock
                    className={`h-6 w-6 ${
                      timeLeft <= 5
                        ? 'text-[#EF4444]'
                        : timeLeft <= 10
                        ? 'text-[#F59E0B]'
                        : 'text-[#E5B84B]'
                    }`}
                  />
                  <div>
                    <span className="text-[11px] text-[#94A3B8] block">مؤقت الجولة المباشرة</span>
                    <span
                      className={`font-mono text-3xl font-bold tabular-nums ${
                        timeLeft <= 5
                          ? 'text-[#F87171]'
                          : timeLeft <= 10
                          ? 'text-[#FBBF24]'
                          : 'text-[#FFFFFF]'
                      }`}
                    >
                      {timeLeft} ثانية
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSpeakCard(currentCard.question)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      isSpeaking
                        ? 'border-[#10B981] bg-[#10B981] text-[#081020]'
                        : 'border-[#E5B84B]/50 bg-[#101D36] text-[#E5B84B] hover:bg-[#162747]'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>إيقاف الصوت</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>استمع للسؤال</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setTimerRunning((r) => !r);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] whitespace-nowrap cursor-pointer"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{timerRunning ? 'إيقاف' : 'بدء العد التنازلي'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setTimerRunning(false);
                      setTimeLeft(currentCard.timeLimitSeconds);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#FFFFFF] whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>إعادة ({currentCard.timeLimitSeconds} ث)</span>
                  </button>
                </div>
              </div>

              {/* Question Display Frame */}
              <div className="rounded-xl border border-[#E5B84B]/50 bg-gradient-to-b from-[#132340]/95 to-[#0B1528]/95 px-6 py-8 sm:px-10 text-center">
                <h3 className="mx-auto max-w-3xl font-serif text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.65] text-[#FFFFFF] whitespace-pre-line [text-wrap:balance]">
                  {currentCard.question}
                </h3>
              </div>

              {/* Contestant Write / Speak Input */}
              <ContestantResponseBar
                resetKey={currentCard.id}
                expectedAnswer={currentCard.answer}
                label="إجابة المتسابق على المنصة (كتابةً أو نطقاً بالصوت):"
                onCorrectDetected={() => setShowAnswer(true)}
              />

              {/* Clue & Answer Action Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {currentCard.clue && (
                  <button
                    type="button"
                    onClick={() => {
                      playLifelineSound();
                      setShowClue((c) => !c);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#101D36] px-4 py-2 text-xs font-semibold text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>{showClue ? 'إخفاء التلميح' : 'تلميح للمتسابق'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setShowAnswer((a) => !a);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#2C426B] bg-[#162747] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:border-[#E5B84B] cursor-pointer"
                >
                  {showAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>{showAnswer ? 'إخفاء الجواب' : 'كشف الجواب للجنة التحكيم'}</span>
                </button>

                {awardedCards[currentCard.id] ? (
                  <span className="text-xs font-semibold text-[#34D399]">
                    تم منح {currentCard.points} نقاط لفريق «{awardedCards[currentCard.id]}»
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleAwardCardPoints(currentCard)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#34D399] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>منح {currentCard.points} نقاط للفريق المختار</span>
                  </button>
                )}
              </div>

              {/* Revealed Clue */}
              {showClue && currentCard.clue && (
                <div className="rounded-lg border border-[#E5B84B]/40 bg-[#101D36] p-4 text-sm text-[#FDE68A]">
                  <strong>تلميح إرشادي:</strong> {currentCard.clue}
                </div>
              )}

              {/* Revealed Answer & Explanation */}
              {showAnswer && (
                <div className="rounded-xl border border-[#10B981]/50 bg-[#064E3B]/35 p-5 space-y-2">
                  <p className="text-xs font-bold text-[#34D399]">الجواب المعتمد:</p>
                  <p className="font-serif text-xl font-bold text-[#FFFFFF] leading-relaxed">
                    {currentCard.answer}
                  </p>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    <strong>التفسير اللغوي:</strong> {currentCard.explanation}
                  </p>
                </div>
              )}

              {/* Card Deck Footer Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#1E3256]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={cardIdx === 0}
                    onClick={() => {
                      playClickSound();
                      setCardIdx((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs font-medium text-[#F8FAFC] disabled:opacity-40 hover:border-[#E5B84B] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span>البطاقة السابقة</span>
                  </button>
                  <button
                    type="button"
                    disabled={cardIdx >= activeTrack.cards.length - 1}
                    onClick={() => {
                      playClickSound();
                      setCardIdx((i) => Math.min(activeTrack.cards.length - 1, i + 1));
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs font-medium text-[#F8FAFC] disabled:opacity-40 hover:border-[#E5B84B] cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>البطاقة التالية</span>
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {activeTrack.cards.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setCardIdx(idx);
                      }}
                      className={`h-8 w-8 rounded font-mono text-xs tabular-nums cursor-pointer ${
                        idx === cardIdx
                          ? 'bg-[#E5B84B] text-[#081020] font-bold'
                          : 'border border-[#1E3256] bg-[#0F1D36] text-[#CBD5E1] hover:border-[#E5B84B]/50'
                      }`}
                    >
                      {c.cardNumber}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* VIEW 2: DECK GRID */}
      {viewMode === 'deck' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {activeTrack.cards.map((card, idx) => (
            <div
              key={card.id}
              className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span className="font-mono font-bold text-[#34D399] tabular-nums">
                    بطاقة #{card.cardNumber} · {card.categoryLabel}
                  </span>
                  <span className="font-mono text-[#E5B84B] tabular-nums">
                    {card.timeLimitSeconds} ث · {card.points} ن
                  </span>
                </div>
                <p className="font-serif text-xl font-bold text-[#FFFFFF] leading-relaxed whitespace-pre-line">
                  {card.question}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1E3256] text-xs">
                <span className="text-[#94A3B8]">المهارة: {card.skillFocus}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx(idx);
                    setViewMode('stage');
                  }}
                  className="font-semibold text-[#E5B84B] hover:underline cursor-pointer"
                >
                  فتح على شاشة العرض ←
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* VIEW 3: SEPARATE ANSWERS FILE */}
      {viewMode === 'separate_answers' && (
        <section className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#1E3256] pb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#34D399]">
                ملف الإجابات والتفسيرات المنفصل — {activeTrack.title}
              </h3>
              <p className="text-xs text-[#94A3B8]">
                مخصص للجنة التحكيم ومقدم المسابقة فقط، ومفصول كلياً عن بطاقات العرض.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {activeTrack.cards.map((card) => (
              <div
                key={card.id}
                className="rounded-lg border border-[#1E3256] bg-[#0B1528] p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
                  <span className="font-mono font-bold text-[#FFFFFF] tabular-nums">
                    بطاقة #{card.cardNumber} · {card.categoryLabel}
                  </span>
                  <span className="font-mono font-semibold text-[#E5B84B] tabular-nums">
                    {card.points} نقاط
                  </span>
                </div>
                <p className="text-sm font-bold text-[#34D399] leading-relaxed">
                  الإجابة: {card.answer}
                </p>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  التفسير: {card.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
