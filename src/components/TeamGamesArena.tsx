import React, { useEffect, useState } from 'react';
import { Check, Eye, Pause, Play, Plus, RotateCcw, Square, Volume2, X } from 'lucide-react';
import {
  FASTEST_ANSWER_ITEMS,
  MINUTE_CHALLENGE_DECKS,
  MISSING_WORD_ITEMS,
  SENTENCE_RACE_ITEMS,
  SPOT_ERROR_ITEMS,
  SURPRISE_BOXES,
  TEAM_GAMES_META,
  TRUE_FALSE_ITEMS,
  WHO_AM_I_ITEMS
} from '../data/teamGames';
import { Team, TeamGameType } from '../types/competition';
import { LiveStageScoreboard } from './LiveStageScoreboard';
import { ContestantResponseBar } from './ContestantResponseBar';
import {
  playClickSound,
  playCorrectSound,
  playPointAwardSound,
  playTimerEndSound,
  playTimerTickSound,
  playWrongSound,
  speakArabicText,
  stopArabicSpeech
} from '../utils/soundEngine';

interface TeamGamesArenaProps {
  teams: Team[];
  onAwardBonus: (teamId: string, delta: number) => void;
  soundMuted: boolean;
  onToggleMute: () => void;
}

export const TeamGamesArena: React.FC<TeamGamesArenaProps> = ({
  teams,
  onAwardBonus,
  soundMuted,
  onToggleMute
}) => {
  const [selectedGame, setSelectedGame] = useState<TeamGameType>('minute_challenge');
  const [activeTeamId, setActiveTeamId] = useState<string>(teams[0]?.id ?? '');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  // 1. Minute Challenge state
  const [deckIdx, setDeckIdx] = useState(0);
  const [minuteItemIdx, setMinuteItemIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [minuteScore, setMinuteScore] = useState(0);

  // 2. Surprise Box state
  const [openedBoxes, setOpenedBoxes] = useState<Record<number, boolean>>({});
  const [selectedBoxId, setSelectedBoxId] = useState<number | null>(null);
  const [boxAnswerShown, setBoxAnswerShown] = useState(false);

  // 3. Who Am I state
  const [whoIdx, setWhoIdx] = useState(0);
  const [cluesRevealed, setCluesRevealed] = useState(1);
  const [whoNameShown, setWhoNameShown] = useState(false);

  // 4. Missing Word state
  const [missingHintsShown, setMissingHintsShown] = useState<Record<string, boolean>>({});
  const [missingAnsShown, setMissingAnsShown] = useState<Record<string, boolean>>({});

  // 5. True/False state
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});

  // 6. Spot Error state
  const [spotRevealed, setSpotRevealed] = useState<Record<string, boolean>>({});

  // 7. Fastest Answer state
  const [fastRevealed, setFastRevealed] = useState<Record<string, boolean>>({});

  // 8. Sentence Race state
  const [raceIdx, setRaceIdx] = useState(0);
  const [assembledIndices, setAssembledIndices] = useState<number[]>([]);
  const [raceAnswerShown, setRaceAnswerShown] = useState(false);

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

  const currentMeta = TEAM_GAMES_META.find((g) => g.id === selectedGame) ?? TEAM_GAMES_META[0];
  const activeDeck = MINUTE_CHALLENGE_DECKS[deckIdx];
  const currentMinuteItem = activeDeck.items[minuteItemIdx % activeDeck.items.length];
  const currentWho = WHO_AM_I_ITEMS[whoIdx];
  const currentRace = SENTENCE_RACE_ITEMS[raceIdx];

  const assembledSentence = assembledIndices
    .map((idx) => currentRace.scrambledWords[idx])
    .join(' ');
  const isRaceExactMatch = assembledSentence === currentRace.correctSentence;

  const awardToSelectedTeam = (points: number) => {
    if (!activeTeamId) return;
    playPointAwardSound();
    onAwardBonus(activeTeamId, points);
  };

  const handleSpeak = (key: string, text: string) => {
    if (speakingKey === key) {
      stopArabicSpeech();
      setSpeakingKey(null);
      return;
    }
    speakArabicText(text, {
      onStart: () => setSpeakingKey(key),
      onEnd: () => setSpeakingKey(null),
      onError: () => setSpeakingKey(null)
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

      {/* Header & Team Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#1E3256] pb-5">
        <div>
          <p className="text-xs font-medium text-[#E5B84B]">الألعاب الجماعية التفاعلية على الخشبة</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
            فقرات المسابقات الجماعية التلفزيونية
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            8 جولات تفاعلية بين الفرق بمؤثرات صوتية ومؤقتات حية ومنصات نقاط مباشرة.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="arena-team-select" className="text-xs font-semibold text-[#94A3B8]">
            الفريق على المنصة:
          </label>
          <select
            id="arena-team-select"
            value={activeTeamId}
            onChange={(e) => setActiveTeamId(e.target.value)}
            className="rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-sm font-semibold text-[#E5B84B] focus:border-[#E5B84B] focus:outline-none"
          >
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({Object.values(t.scoresByRound).reduce((a, b) => a + b, 0) + t.bonusPoints} ن)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 8 Games Selector Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {TEAM_GAMES_META.map((g) => {
          const active = g.id === selectedGame;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                playClickSound();
                setSelectedGame(g.id);
              }}
              className={`rounded-lg border p-3.5 text-right transition-colors cursor-pointer ${
                active
                  ? 'border-[#E5B84B] bg-[#162747] text-[#E5B84B]'
                  : 'border-[#1E3256] bg-[#0B1528] text-[#CBD5E1] hover:border-[#3B5584] hover:text-[#FFFFFF]'
              }`}
            >
              <span className="font-mono text-xs text-[#E5B84B] tabular-nums">
                0{g.number}
              </span>
              <p className="mt-1 text-sm font-bold truncate">{g.title}</p>
            </button>
          );
        })}
      </div>

      {/* Active Game Rules Card */}
      <section className="rounded-xl border border-[#263B61] bg-[#0B1528] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3256] pb-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">{currentMeta.title}</h2>
            <p className="text-sm text-[#94A3B8]">{currentMeta.tagline}</p>
          </div>
          <span className="text-xs font-semibold text-[#E5B84B]">{currentMeta.scoring}</span>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#CBD5E1] leading-relaxed">
          {currentMeta.rules.map((r, i) => (
            <li key={i} className="rounded-lg bg-[#0F1D36] border border-[#1E3256] p-3">
              {r}
            </li>
          ))}
        </ul>
      </section>

      {/* 1. MINUTE CHALLENGE */}
      {selectedGame === 'minute_challenge' && (
        <section className="rounded-2xl border border-[#E5B84B]/40 bg-[#0F1D36] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3256] pb-5">
            <div className="flex items-center gap-2">
              {MINUTE_CHALLENGE_DECKS.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setDeckIdx(i);
                    setMinuteItemIdx(0);
                  }}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    deckIdx === i
                      ? 'bg-[#E5B84B] text-[#081020]'
                      : 'border border-[#2C426B] bg-[#0B1528] text-[#CBD5E1] hover:border-[#E5B84B]'
                  }`}
                >
                  المجموعة {i + 1}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-xs text-[#94A3B8]">الوقت المتبقي</p>
                <p
                  className={`font-mono text-4xl font-bold tabular-nums ${
                    timeLeft <= 10 ? 'text-[#F87171]' : 'text-[#34D399]'
                  }`}
                >
                  {timeLeft} ث
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-[#94A3B8]">نقاط الجولة</p>
                <p className="font-mono text-4xl font-bold text-[#E5B84B] tabular-nums">
                  {minuteScore}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setTimerRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{timerRunning ? 'إيقاف مؤقت' : 'تشغيل المؤقت (60 ث)'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound();
                setTimerRunning(false);
                setTimeLeft(60);
                setMinuteScore(0);
                setMinuteItemIdx(0);
              }}
              className="inline-flex items-center gap-2 rounded-md border border-[#2C426B] bg-[#0B1528] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#E5B84B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>تصفير الجولة</span>
            </button>

            {minuteScore > 0 && (
              <button
                type="button"
                onClick={() => {
                  awardToSelectedTeam(minuteScore);
                  setMinuteScore(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#34D399] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>اعتماد {minuteScore} نقطة للفريق المختار</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-[#E5B84B]/45 bg-[#081020] p-6 sm:p-8 space-y-5 text-center">
            <div className="flex items-center justify-center gap-3">
              <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                بطاقة {(minuteItemIdx % activeDeck.items.length) + 1} من {activeDeck.items.length}
              </p>
              <button
                type="button"
                onClick={() => handleSpeak('minute-q', currentMinuteItem.prompt)}
                className="inline-flex items-center gap-1 rounded border border-[#2C426B] bg-[#101D36] px-3 py-1 text-xs font-medium text-[#E5B84B] hover:border-[#E5B84B] cursor-pointer"
              >
                {speakingKey === 'minute-q' ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
                <span>{speakingKey === 'minute-q' ? 'إيقاف' : 'استمع'}</span>
              </button>
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
              {currentMinuteItem.prompt}
            </h3>
            <p className="text-sm font-semibold text-[#34D399]">
              الإجابة المعتمدة: {currentMinuteItem.answer}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  playCorrectSound();
                  setMinuteScore((s) => s + 2);
                  setMinuteItemIdx((i) => i + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-5 py-2.5 text-sm font-bold text-[#081020] hover:bg-[#34D399] cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>إجابة صحيحة (+2)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setMinuteItemIdx((i) => i + 1);
                }}
                className="rounded-md border border-[#2C426B] bg-[#101D36] px-5 py-2.5 text-sm font-medium text-[#CBD5E1] hover:text-[#FFFFFF] cursor-pointer"
              >
                تجاوز للسؤال التالي
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 2. SURPRISE BOX */}
      {selectedGame === 'surprise_box' && (
        <section className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SURPRISE_BOXES.map((box) => {
              const isOpened = Boolean(openedBoxes[box.id]);
              const isSelected = selectedBoxId === box.id;
              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setOpenedBoxes((prev) => ({ ...prev, [box.id]: true }));
                    setSelectedBoxId(box.id);
                    setBoxAnswerShown(false);
                  }}
                  className={`rounded-xl border-2 p-5 text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#E5B84B] bg-[#162747]'
                      : isOpened
                      ? 'border-[#1E3256] bg-[#0B1528] text-[#64748B]'
                      : 'border-[#2C426B] bg-[#0F1D36] hover:border-[#E5B84B]'
                  }`}
                >
                  <p className="font-mono text-3xl font-bold text-[#E5B84B] tabular-nums">
                    {box.id}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#FFFFFF]">{box.label}</p>
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    {isOpened ? `${box.kind} · ${box.points} ن` : 'صندوق مغلق'}
                  </p>
                </button>
              );
            })}
          </div>

          {selectedBoxId && (
            <div className="rounded-xl border border-[#E5B84B]/50 bg-[#0F1D36] p-6 sm:p-8 space-y-4">
              {(() => {
                const box = SURPRISE_BOXES.find((b) => b.id === selectedBoxId)!;
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
                      <span className="font-semibold text-[#E5B84B]">
                        {box.label} · {box.kind}
                      </span>
                      <span className="font-mono font-bold text-[#34D399] tabular-nums">
                        {box.points} نقاط
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                      {box.prompt}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => handleSpeak(`box-${box.id}`, box.prompt)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#081020] px-3.5 py-2 text-xs font-semibold text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{speakingKey === `box-${box.id}` ? 'إيقاف' : 'استمع'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setBoxAnswerShown((s) => !s);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#2C426B] bg-[#162747] px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:border-[#E5B84B] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{boxAnswerShown ? 'إخفاء الإجابة' : 'كشف الإجابة'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => awardToSelectedTeam(box.points)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#34D399] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>منح {box.points} نقاط للفريق</span>
                      </button>
                    </div>
                    {boxAnswerShown && (
                      <div className="rounded-lg bg-[#064E3B]/40 border border-[#10B981]/50 p-4 text-sm font-semibold text-[#A7F3D0]">
                        {box.answer}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}
        </section>
      )}

      {/* 3. WHO AM I */}
      {selectedGame === 'who_am_i' && (
        <section className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3256] pb-4">
            <div className="flex flex-wrap gap-1.5">
              {WHO_AM_I_ITEMS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setWhoIdx(i);
                    setCluesRevealed(1);
                    setWhoNameShown(false);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-mono tabular-nums cursor-pointer ${
                    whoIdx === i
                      ? 'bg-[#E5B84B] text-[#081020] font-bold'
                      : 'border border-[#2C426B] bg-[#0B1528] text-[#CBD5E1] hover:border-[#E5B84B]'
                  }`}
                >
                  شخصية {i + 1}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs font-semibold text-[#E5B84B] tabular-nums">
              الرصيد الحالي: {cluesRevealed === 1 ? 6 : cluesRevealed === 2 ? 4 : 2} نقاط
            </span>
          </div>

          <div className="space-y-3">
            {currentWho.clues.slice(0, cluesRevealed).map((clue, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#263B61] bg-[#0B1528] p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#E5B84B]">
                    التلميح {idx + 1} ({idx === 0 ? '6 نقاط' : idx === 1 ? '4 نقاط' : 'نقطتان'})
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSpeak(`who-${currentWho.id}-${idx}`, clue)}
                    className="inline-flex items-center gap-1 rounded border border-[#2C426B] bg-[#101D36] px-2.5 py-1 text-[11px] font-medium text-[#E5B84B] hover:border-[#E5B84B] cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{speakingKey === `who-${currentWho.id}-${idx}` ? 'إيقاف' : 'استمع'}</span>
                  </button>
                </div>
                <p className="font-serif text-xl font-bold text-[#FFFFFF]">{clue}</p>
              </div>
            ))}
          </div>

          <ContestantResponseBar
            resetKey={`who-${currentWho.id}`}
            expectedAnswer={currentWho.name}
            label="خمن اسم الشخصية كتابةً أو عبر الميكروفون"
            placeholder="اكتب اسم الشخصية الأدبية أو العلمية أو انطق به..."
            onCorrectDetected={() => setWhoNameShown(true)}
          />

          <div className="flex flex-wrap items-center gap-3">
            {cluesRevealed < 3 && (
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setCluesRevealed((c) => Math.min(3, c + 1));
                }}
                className="rounded-md border border-[#2C426B] bg-[#0B1528] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#E5B84B] cursor-pointer"
              >
                كشف التلميح التالي
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setWhoNameShown(true);
              }}
              className="rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
            >
              كشف اسم الشخصية
            </button>
            <button
              type="button"
              onClick={() =>
                awardToSelectedTeam(cluesRevealed === 1 ? 6 : cluesRevealed === 2 ? 4 : 2)
              }
              className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#34D399] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>منح النقاط للفريق</span>
            </button>
          </div>

          {whoNameShown && (
            <div className="rounded-lg border border-[#10B981]/50 bg-[#064E3B]/35 p-5 space-y-1">
              <h3 className="font-serif text-2xl font-bold text-[#34D399]">{currentWho.name}</h3>
              <p className="text-xs text-[#E5B84B]">{currentWho.era}</p>
              <p className="text-sm text-[#CBD5E1]">{currentWho.summary}</p>
            </div>
          )}
        </section>
      )}

      {/* 4. MISSING WORD */}
      {selectedGame === 'missing_word' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MISSING_WORD_ITEMS.map((item) => {
            const hintShown = Boolean(missingHintsShown[item.id]);
            const ansShown = Boolean(missingAnsShown[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-[#94A3B8]">{item.source}</p>
                  <button
                    type="button"
                    onClick={() => handleSpeak(item.id, item.sentenceWithBlank.replace(/\.+/g, ' فراغ '))}
                    className="inline-flex items-center gap-1 rounded border border-[#2C426B] bg-[#0B1528] px-2.5 py-1 text-[11px] font-medium text-[#E5B84B] hover:border-[#E5B84B] cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{speakingKey === item.id ? 'إيقاف' : 'استمع'}</span>
                  </button>
                </div>
                <p className="font-serif text-xl font-bold text-[#FFFFFF] leading-relaxed">
                  {item.sentenceWithBlank}
                </p>

                {hintShown && (
                  <p className="text-xs text-[#FDE68A] bg-[#0B1528] border border-[#E5B84B]/30 rounded p-2.5">
                    التلميح: {item.hint}
                  </p>
                )}

                {ansShown && (
                  <p className="text-sm font-bold text-[#34D399] bg-[#064E3B]/40 border border-[#10B981]/40 rounded p-2.5">
                    الكلمة المفقودة: {item.missingWord}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setMissingHintsShown((p) => ({ ...p, [item.id]: !p[item.id] }));
                    }}
                    className="rounded border border-[#2C426B] bg-[#0B1528] px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-[#E5B84B] cursor-pointer"
                  >
                    {hintShown ? 'إخفاء التلميح' : 'تلميح (-1 ن)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setMissingAnsShown((p) => ({ ...p, [item.id]: !p[item.id] }));
                    }}
                    className="rounded border border-[#E5B84B]/50 px-3 py-1.5 text-xs font-semibold text-[#E5B84B] hover:bg-[#E5B84B]/10 cursor-pointer"
                  >
                    {ansShown ? 'إخفاء الكلمة' : 'كشف الكلمة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => awardToSelectedTeam(hintShown ? 2 : 3)}
                    className="inline-flex items-center gap-1 rounded bg-[#10B981] px-3 py-1.5 text-xs font-bold text-[#081020] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>+{hintShown ? 2 : 3}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 5. TRUE OR FALSE */}
      {selectedGame === 'true_false' && (
        <section className="space-y-4">
          {TRUE_FALSE_ITEMS.map((item, idx) => {
            const chosen = tfAnswers[item.id];
            const hasChosen = chosen !== undefined;
            const isCorrect = chosen === item.isTrue;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="font-serif text-lg font-bold text-[#FFFFFF]">
                    <span className="font-mono text-xs text-[#E5B84B] ml-2 tabular-nums">
                      {idx + 1}.
                    </span>
                    {item.statement}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSpeak(item.id, item.statement)}
                      aria-label="استماع للعبارة"
                      className="rounded-md border border-[#2C426B] bg-[#0B1528] p-2 text-[#E5B84B] hover:border-[#E5B84B] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTfAnswers((p) => ({ ...p, [item.id]: true }));
                        if (item.isTrue) playCorrectSound();
                        else playWrongSound();
                      }}
                      className={`rounded-md border px-4 py-1.5 text-xs font-bold cursor-pointer ${
                        chosen === true
                          ? 'border-[#10B981] bg-[#10B981] text-[#081020]'
                          : 'border-[#2C426B] bg-[#0B1528] text-[#F8FAFC] hover:border-[#10B981]'
                      }`}
                    >
                      صح
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTfAnswers((p) => ({ ...p, [item.id]: false }));
                        if (!item.isTrue) playCorrectSound();
                        else playWrongSound();
                      }}
                      className={`rounded-md border px-4 py-1.5 text-xs font-bold cursor-pointer ${
                        chosen === false
                          ? 'border-[#EF4444] bg-[#EF4444] text-[#FFFFFF]'
                          : 'border-[#2C426B] bg-[#0B1528] text-[#F8FAFC] hover:border-[#EF4444]'
                      }`}
                    >
                      خطأ
                    </button>
                  </div>
                </div>

                {hasChosen && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#0B1528] border border-[#1E3256] px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#34D399]">
                          <Check className="h-4 w-4" /> إجابة صائبة
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-[#F87171]">
                          <X className="h-4 w-4" /> غير صائب
                        </span>
                      )}
                      <span className="text-[#CBD5E1]">— {item.correction}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => awardToSelectedTeam(item.isTrue ? 2 : 3)}
                      className="rounded bg-[#10B981] px-2.5 py-1 font-bold text-[#081020] cursor-pointer"
                    >
                      منح +{item.isTrue ? 2 : 3} ن
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* 6. SPOT THE ERROR */}
      {selectedGame === 'spot_error' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SPOT_ERROR_ITEMS.map((item, idx) => {
            const shown = Boolean(spotRevealed[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-mono text-[#E5B84B] tabular-nums">جملة {idx + 1}</p>
                  <button
                    type="button"
                    onClick={() => handleSpeak(item.id, item.faultySentence)}
                    className="inline-flex items-center gap-1 rounded border border-[#2C426B] bg-[#0B1528] px-2.5 py-1 text-[11px] font-medium text-[#E5B84B] hover:border-[#E5B84B] cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{speakingKey === item.id ? 'إيقاف' : 'استمع'}</span>
                  </button>
                </div>
                <p className="font-serif text-xl font-bold text-[#FFFFFF] leading-relaxed">
                  {item.faultySentence}
                </p>

                {shown && (
                  <div className="rounded-lg bg-[#0B1528] border border-[#1E3256] p-4 space-y-1.5 text-xs">
                    <p className="text-[#F87171] font-semibold">
                      موضع الخطأ: {item.errorPhrase}
                    </p>
                    <p className="text-[#34D399] font-bold text-sm">{item.correctedSentence}</p>
                    <p className="text-[#CBD5E1]">{item.rule}</p>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setSpotRevealed((p) => ({ ...p, [item.id]: !p[item.id] }));
                    }}
                    className="rounded border border-[#2C426B] bg-[#0B1528] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] hover:border-[#E5B84B] cursor-pointer"
                  >
                    {shown ? 'إخفاء التصحيح' : 'كشف الخطأ والتصويب'}
                  </button>
                  <button
                    type="button"
                    onClick={() => awardToSelectedTeam(4)}
                    className="inline-flex items-center gap-1 rounded bg-[#10B981] px-3 py-1.5 text-xs font-bold text-[#081020] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>منح 4 نقاط</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 7. FASTEST ANSWER */}
      {selectedGame === 'fastest_answer' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FASTEST_ANSWER_ITEMS.map((item, idx) => {
            const shown = Boolean(fastRevealed[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                  <span>
                    سؤال {idx + 1} · {item.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(item.id, item.question)}
                      className="inline-flex items-center gap-1 rounded border border-[#2C426B] bg-[#0B1528] px-2 py-0.5 text-[11px] font-medium text-[#E5B84B] hover:border-[#E5B84B] cursor-pointer"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{speakingKey === item.id ? 'إيقاف' : 'استمع'}</span>
                    </button>
                    <span className="font-mono text-[#E5B84B]">3 نقاط</span>
                  </div>
                </div>
                <p className="font-serif text-xl font-bold text-[#FFFFFF]">{item.question}</p>
                {shown && (
                  <p className="text-sm font-bold text-[#34D399] bg-[#064E3B]/40 border border-[#10B981]/40 rounded p-2.5">
                    الجواب: {item.answer}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setFastRevealed((p) => ({ ...p, [item.id]: !p[item.id] }));
                    }}
                    className="rounded border border-[#2C426B] bg-[#0B1528] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] hover:border-[#E5B84B] cursor-pointer"
                  >
                    {shown ? 'إخفاء' : 'كشف الجواب'}
                  </button>
                  <button
                    type="button"
                    onClick={() => awardToSelectedTeam(3)}
                    className="inline-flex items-center gap-1 rounded bg-[#10B981] px-3 py-1.5 text-xs font-bold text-[#081020] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span>+3 للفريق الأسرع</span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 8. SENTENCE RACE */}
      {selectedGame === 'sentence_race' && (
        <section className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3256] pb-4">
            <div className="flex flex-wrap gap-1.5">
              {SENTENCE_RACE_ITEMS.map((sr, idx) => (
                <button
                  key={sr.id}
                  type="button"
                  onClick={() => {
                    playClickSound();
                    setRaceIdx(idx);
                    setAssembledIndices([]);
                    setRaceAnswerShown(false);
                  }}
                  className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    raceIdx === idx
                      ? 'bg-[#E5B84B] text-[#081020] font-bold'
                      : 'border border-[#2C426B] bg-[#0B1528] text-[#CBD5E1] hover:border-[#E5B84B]'
                  }`}
                >
                  الجملة {idx + 1}
                </button>
              ))}
            </div>
            <span className="text-xs text-[#E5B84B] font-semibold">
              المحور: {currentRace.theme}
            </span>
          </div>

          <div className="space-y-4">
            <p className="text-xs text-[#94A3B8]">
              انقر على الكلمات المبعثرة بالترتيب الصحيح لبناء الجملة الفصيحة:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {currentRace.scrambledWords.map((word, idx) => {
                const used = assembledIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={used}
                    onClick={() => {
                      playClickSound();
                      setAssembledIndices((prev) => [...prev, idx]);
                    }}
                    className={`rounded-lg border px-4 py-2 font-serif text-lg font-bold transition-colors cursor-pointer ${
                      used
                        ? 'border-[#1E3256] bg-[#081020] text-[#475569] cursor-not-allowed'
                        : 'border-[#E5B84B]/50 bg-[#0B1528] text-[#FFFFFF] hover:border-[#E5B84B]'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>

            <div className="min-h-[68px] rounded-lg border border-[#2C426B] bg-[#081020] p-4 flex flex-wrap items-center gap-2">
              {assembledIndices.length === 0 ? (
                <span className="text-sm text-[#64748B]">
                  تظهر الجملة المركبة هنا أثناء اختيار الكلمات...
                </span>
              ) : (
                assembledIndices.map((wordIdx, pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() =>
                      setAssembledIndices((prev) => prev.filter((_, i) => i !== pos))
                    }
                    className="rounded bg-[#E5B84B]/20 border border-[#E5B84B]/40 px-3 py-1 font-serif text-lg font-bold text-[#E5B84B] hover:bg-[#E5B84B]/30 cursor-pointer"
                  >
                    {currentRace.scrambledWords[wordIdx]}
                  </button>
                ))
              )}
            </div>

            {assembledIndices.length === currentRace.scrambledWords.length && (
              <div
                className={`rounded-lg p-3 text-sm font-semibold ${
                  isRaceExactMatch
                    ? 'bg-[#064E3B]/50 border border-[#10B981]/50 text-[#34D399]'
                    : 'bg-[#7F1D1D]/40 border border-[#EF4444]/40 text-[#FCA5A5]'
                }`}
              >
                {isRaceExactMatch
                  ? `أحسنت! تركيب سليم وبليغ (${currentRace.moral}).`
                  : 'حاول إعادة ترتيب بعض الكلمات للحصول على التركيب الأفصح.'}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setAssembledIndices([]);
                }}
                className="rounded-md border border-[#2C426B] bg-[#0B1528] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#E5B84B] cursor-pointer"
              >
                إفراغ الترتيب
              </button>
              <button
                type="button"
                onClick={() => handleSpeak(`race-${currentRace.id}`, currentRace.correctSentence)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#0B1528] px-4 py-2 text-xs font-medium text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{speakingKey === `race-${currentRace.id}` ? 'إيقاف' : 'استمع للجملة النموذجية'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setRaceAnswerShown((s) => !s);
                }}
                className="rounded-md border border-[#2C426B] bg-[#162747] px-4 py-2 text-xs font-medium text-[#FFFFFF] hover:border-[#E5B84B] cursor-pointer"
              >
                {raceAnswerShown ? 'إخفاء الصياغة النموذجية' : 'كشف الجملة النموذجية'}
              </button>
              <button
                type="button"
                onClick={() => awardToSelectedTeam(5)}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#10B981] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#34D399] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>منح 5 نقاط للفريق</span>
              </button>
            </div>

            {raceAnswerShown && (
              <p className="rounded-lg bg-[#064E3B]/35 border border-[#10B981]/50 p-4 font-serif text-xl font-bold text-[#34D399]">
                {currentRace.correctSentence}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
