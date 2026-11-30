import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  UserPlus,
  Volume2
} from 'lucide-react';
import {
  GENERAL_SCHEDULE,
  INTRO_SECTION,
  OBJECTIVES_LIST,
  SCORING_RULES
} from '../data/programAndIntro';
import { Team } from '../types/competition';
import { LiveStageScoreboard } from './LiveStageScoreboard';
import {
  playClickSound,
  playShowIntroSting,
  playTimerEndSound,
  playTimerTickSound,
  speakArabicText,
  stopArabicSpeech
} from '../utils/soundEngine';

/* Shared Header + Footer Navigation for Program Segment Pages */
interface SegmentShellHeaderProps {
  index: number;
}

export const SegmentShellHeader: React.FC<SegmentShellHeaderProps> = ({ index }) => {
  const item = GENERAL_SCHEDULE[index];
  if (!item) return null;
  return (
    <header className="rounded-2xl border border-[#E5B84B]/35 bg-gradient-to-l from-[#132340] to-[#0B1528] p-6 sm:p-8 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-[#E5B84B] font-semibold">
          <span className="font-mono tabular-nums">الفقرة 0{index + 1} من 07</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{item.time}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">المدة: {item.duration}</span>
        </div>
        <span className="text-[#94A3B8]">{item.responsible}</span>
      </div>
      <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#FFFFFF] leading-snug">
        {item.segment}
      </h1>
      <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">{item.details}</p>
    </header>
  );
};

interface SegmentPagerProps {
  prevLabel?: string;
  nextLabel?: string;
  onPrev?: () => void;
  onNext?: () => void;
}

export const SegmentPager: React.FC<SegmentPagerProps> = ({
  prevLabel,
  nextLabel,
  onPrev,
  onNext
}) => (
  <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-[#1E3256] pt-6">
    {onPrev && prevLabel ? (
      <button
        type="button"
        onClick={() => {
          playClickSound();
          onPrev();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="inline-flex items-center gap-2 rounded-md border border-[#2C426B] bg-[#0B1528] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:border-[#E5B84B] cursor-pointer"
      >
        <ChevronRight className="h-4 w-4 text-[#E5B84B]" />
        <span>الفقرة السابقة: {prevLabel}</span>
      </button>
    ) : (
      <div />
    )}

    {onNext && nextLabel && (
      <button
        type="button"
        onClick={() => {
          playClickSound();
          onNext();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="inline-flex items-center gap-2 rounded-md bg-[#E5B84B] px-5 py-2.5 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
      >
        <span>الفقرة التالية: {nextLabel}</span>
        <ChevronLeft className="h-4 w-4" />
      </button>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* SEGMENT 1 PAGE (08:30 – 09:00): Reception, Team Setup & Rules      */
/* ------------------------------------------------------------------ */
interface SegmentReceptionPageProps {
  teams: Team[];
  onUpdateTeam: (teamId: string, patch: Partial<Team>) => void;
  onAddTeam: (name: string, captain: string, motto: string) => void;
  onRemoveTeam: (teamId: string) => void;
  onQuickAdjustBonus: (teamId: string, delta: number) => void;
  soundMuted: boolean;
  onToggleMute: () => void;
  onOpenPrintScoring: () => void;
}

export const SegmentReceptionPage: React.FC<SegmentReceptionPageProps> = ({
  teams,
  onUpdateTeam,
  onAddTeam,
  onRemoveTeam,
  onQuickAdjustBonus,
  soundMuted,
  onToggleMute,
  onOpenPrintScoring
}) => {
  const [name, setName] = useState('');
  const [captain, setCaptain] = useState('');
  const [motto, setMotto] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    playClickSound();
    onAddTeam(
      name.trim(),
      captain.trim() || 'قائد الفريق',
      motto.trim() || 'بالفصحى نبدع ونرتقي'
    );
    setName('');
    setCaptain('');
    setMotto('');
  };

  return (
    <div className="space-y-6">
      <SegmentShellHeader index={0} />

      <LiveStageScoreboard
        teams={teams}
        onQuickAdjustPoints={onQuickAdjustBonus}
        soundMuted={soundMuted}
        onToggleMute={onToggleMute}
      />

      {/* Team Badges & Roster Setup */}
      <section className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3256] pb-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
              توزيع الفرق الستة وتعيين القادة والشارات
            </h2>
            <p className="text-xs text-[#94A3B8]">
              يمكن تعديل أسماء الفرق وقادتها مباشرةً قبل انطلاق المسابقات الرسمية.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPrintScoring}
            className="inline-flex items-center gap-2 rounded-md border border-[#E5B84B]/50 bg-[#0B1528] px-4 py-2 text-xs font-semibold text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة شبكة التنقيط وأوراق الفرق</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((t, idx) => (
            <div
              key={t.id}
              className="rounded-xl border border-[#263B61] bg-[#0B1528] p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-[#E5B84B] tabular-nums">
                  الشارة 0{idx + 1}
                </span>
                {teams.length > 2 && (
                  <button
                    type="button"
                    aria-label={`حذف ${t.name}`}
                    onClick={() => onRemoveTeam(t.id)}
                    className="text-[#64748B] hover:text-[#F87171] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={t.name}
                  onChange={(e) => onUpdateTeam(t.id, { name: e.target.value })}
                  aria-label={`اسم الفريق ${idx + 1}`}
                  className="w-full rounded border border-[#1E3256] bg-[#101D36] px-2.5 py-1.5 font-serif text-lg font-bold text-[#FFFFFF] focus:border-[#E5B84B] focus:outline-none"
                />
                <input
                  type="text"
                  value={t.captain}
                  onChange={(e) => onUpdateTeam(t.id, { captain: e.target.value })}
                  aria-label={`قائد ${t.name}`}
                  className="w-full rounded border border-[#1E3256] bg-[#101D36] px-2.5 py-1 text-xs text-[#34D399] focus:border-[#E5B84B] focus:outline-none"
                />
                <input
                  type="text"
                  value={t.motto}
                  onChange={(e) => onUpdateTeam(t.id, { motto: e.target.value })}
                  aria-label={`شعار ${t.name}`}
                  className="w-full rounded border border-[#1E3256] bg-[#101D36] px-2.5 py-1 text-xs text-[#94A3B8] focus:border-[#E5B84B] focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Quick Add Team */}
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-[#1E3256] bg-[#0B1528] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label htmlFor="seg1-team-name" className="block text-xs text-[#CBD5E1] mb-1">
              فريق جديد
            </label>
            <input
              id="seg1-team-name"
              type="text"
              placeholder="اسم الفريق"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#E5B84B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="seg1-team-cap" className="block text-xs text-[#CBD5E1] mb-1">
              قائد الفريق
            </label>
            <input
              id="seg1-team-cap"
              type="text"
              placeholder="اسم القائد"
              value={captain}
              onChange={(e) => setCaptain(e.target.value)}
              className="w-full rounded border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#E5B84B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="seg1-team-motto" className="block text-xs text-[#CBD5E1] mb-1">
              الشعار
            </label>
            <input
              id="seg1-team-motto"
              type="text"
              placeholder="شعار تحفيزي"
              value={motto}
              onChange={(e) => setMotto(e.target.value)}
              className="w-full rounded border border-[#2C426B] bg-[#101D36] px-3 py-2 text-xs text-[#FFFFFF] focus:border-[#E5B84B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>إضافة فريق</span>
          </button>
        </form>
      </section>

      {/* General Rules Overview */}
      <section className="rounded-xl border border-[#263B61] bg-[#0B1528] p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-[#E5B84B]">
          ميثاق التنافس ونظام احتساب النقاط
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SCORING_RULES.map((rule, idx) => (
            <div key={idx} className="rounded-lg border border-[#1E3256] bg-[#0F1D36] p-4 space-y-1.5">
              <p className="text-sm font-semibold text-[#34D399]">{rule.title}</p>
              <p className="text-xs leading-relaxed text-[#CBD5E1]">{rule.points}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* SEGMENT 2 PAGE (09:00 – 09:20): Official Opening & Speech          */
/* ------------------------------------------------------------------ */
export const SegmentOpeningPage: React.FC = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const fullOpeningText = `${INTRO_SECTION.title}. ${INTRO_SECTION.historicalNote} ${INTRO_SECTION.paragraphs.join(' ')} ${INTRO_SECTION.quote.text}`;

  const handleToggleSpeech = () => {
    if (isSpeaking) {
      stopArabicSpeech();
      setIsSpeaking(false);
      return;
    }
    speakArabicText(fullOpeningText, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false)
    });
  };

  return (
    <div className="space-y-6">
      <SegmentShellHeader index={1} />

      <section className="relative overflow-hidden rounded-2xl border border-[#E5B84B]/40 bg-[#081020]">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/src/assets/images/tv_quiz_studio_stage_1795940427589.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#081020]/75 via-[#081020]/90 to-[#081020]" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3256] pb-5">
            <div>
              <p className="text-xs font-semibold text-[#E5B84B]">{INTRO_SECTION.dateLabel}</p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#FFFFFF]">
                {INTRO_SECTION.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={playShowIntroSting}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#0B1528] px-4 py-2 text-xs font-semibold text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>شارة الافتتاح الرسمي</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSpeech}
                className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-bold cursor-pointer ${
                  isSpeaking
                    ? 'bg-[#10B981] text-[#081020]'
                    : 'bg-[#E5B84B] text-[#081020] hover:bg-[#F3CA63]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>إيقاف الإلقاء الصوتي</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>استماع لكلمة الافتتاح</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="text-base sm:text-lg leading-[1.9] text-[#E2E8F0]">
            {INTRO_SECTION.historicalNote}
          </p>

          <div className="space-y-4 text-[15px] leading-[1.9] text-[#CBD5E1]">
            {INTRO_SECTION.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <blockquote className="rounded-xl border border-[#E5B84B]/40 bg-[#0B1528]/90 p-6 text-center space-y-2">
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#E5B84B] leading-relaxed">
              {INTRO_SECTION.quote.text}
            </p>
            <p className="text-xs text-[#94A3B8]">{INTRO_SECTION.quote.author}</p>
          </blockquote>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
          الأهداف التربوية والثقافية للاحتفال
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {OBJECTIVES_LIST.map((obj) => (
            <div
              key={obj.index}
              className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-5 space-y-2"
            >
              <span className="font-mono text-sm font-bold text-[#E5B84B] tabular-nums">
                {obj.index}
              </span>
              <h3 className="font-serif text-xl font-bold text-[#FFFFFF]">{obj.title}</h3>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">{obj.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* SEGMENT 4 PAGE (10:35 – 10:55): Cultural Break & Calligraphy Hall  */
/* ------------------------------------------------------------------ */
interface SegmentCulturalBreakPageProps {
  teams: Team[];
}

export const SegmentCulturalBreakPage: React.FC<SegmentCulturalBreakPageProps> = ({ teams }) => {
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playTimerEndSound();
          return 0;
        }
        if (prev <= 6) playTimerTickSound();
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, secondsLeft]);

  const ranked = useMemo(() => {
    return [...teams]
      .map((t) => ({
        ...t,
        total: Object.values(t.scoresByRound).reduce((a, b) => a + b, 0) + t.bonusPoints
      }))
      .sort((a, b) => b.total - a.total);
  }, [teams]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleAnnounceStandings = () => {
    const summary = ranked
      .slice(0, 3)
      .map((t, i) => `في المركز ${i + 1}: فريق ${t.name} بمجموع ${t.total} نقطة`)
      .join('، ');
    speakArabicText(`نتائج الجولة الأولى من مهرجان ديوان الضاد: ${summary}`);
  };

  return (
    <div className="space-y-6">
      <SegmentShellHeader index={3} />

      {/* Break Countdown Banner */}
      <section className="rounded-xl border border-[#E5B84B]/40 bg-[#0F1D36] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Clock className="h-7 w-7 text-[#E5B84B]" />
          <div>
            <p className="text-xs text-[#94A3B8]">مؤقت الاستراحة الثقافية ومعرض الخط العربي</p>
            <p className="font-mono text-3xl sm:text-4xl font-bold text-[#FFFFFF] tabular-nums">
              {mins < 10 ? `0${mins}` : mins}:{secs < 10 ? `0${secs}` : secs}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-4 py-2 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? 'إيقاف مؤقت' : 'تشغيل مؤقت الاستراحة (20 د)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              setRunning(false);
              setSecondsLeft(20 * 60);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-xs text-[#CBD5E1] hover:border-[#E5B84B] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>إعادة ضبط</span>
          </button>
        </div>
      </section>

      {/* Round 1 Standings Announcement */}
      <section className="rounded-xl border border-[#263B61] bg-[#0B1528] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
              إعلان الترتيب المؤقت بعد الجولة الأولى
            </h2>
            <p className="text-xs text-[#94A3B8]">
              ترتيب الفرق المشاركة قبل انطلاق الجولة نصف النهائية
            </p>
          </div>

          <button
            type="button"
            onClick={handleAnnounceStandings}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#101D36] px-4 py-2 text-xs font-semibold text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>إذاعة النتائج الثلاث الأولى صوتياً</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ranked.map((team, idx) => (
            <div
              key={team.id}
              className={`rounded-lg border p-4 text-center ${
                idx === 0
                  ? 'border-[#E5B84B] bg-[#162747]'
                  : 'border-[#1E3256] bg-[#0F1D36]'
              }`}
            >
              <p className="font-mono text-xs font-bold text-[#E5B84B] tabular-nums">
                المركز {idx + 1}
              </p>
              <p className="mt-1 font-serif text-base font-bold text-[#FFFFFF] truncate">
                {team.name}
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#34D399] tabular-nums">
                {team.total}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Calligraphy & Cultural Exhibition Gallery */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
          رواق الخط العربي والمخطوطات التراثية
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <figure className="overflow-hidden rounded-xl border border-[#263B61] bg-[#0F1D36]">
            <img
              src="/src/assets/images/hero_arabic_calligraphy_1795937957931.jpg"
              alt="أدوات الخط العربي والمحبرة وقصبة الكتابة"
              referrerPolicy="no-referrer"
              className="h-52 w-full object-cover"
            />
            <figcaption className="p-4 space-y-1">
              <p className="font-serif text-lg font-bold text-[#E5B84B]">جناح القلم والمحبرة</p>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                عرض لأدوات الخطاط التقليدي: القصبة المبرية، الحبر العربي الأصيل، وورق الرق المصقول.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-xl border border-[#263B61] bg-[#0F1D36]">
            <img
              src="/src/assets/images/competition_stage_banner_1795937957735.jpg"
              alt="خزانة الكتب والمخطوطات العربية القديمة"
              referrerPolicy="no-referrer"
              className="h-52 w-full object-cover"
            />
            <figcaption className="p-4 space-y-1">
              <p className="font-serif text-lg font-bold text-[#E5B84B]">خزانة أمهات الكتب</p>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                مختارات من التراث الأدبي والمعجمي: لسان العرب، البيان والتبيين، ومقامات الحريري.
              </p>
            </figcaption>
          </figure>

          <figure className="overflow-hidden rounded-xl border border-[#263B61] bg-[#0F1D36]">
            <img
              src="/src/assets/images/certificate_crest_ornament_1795937957143.jpg"
              alt="زخرفة هندسية عربية إسلامية مذهبة"
              referrerPolicy="no-referrer"
              className="h-52 w-full object-cover"
            />
            <figcaption className="p-4 space-y-1">
              <p className="font-serif text-lg font-bold text-[#E5B84B]">لوحات التذهيب والرقش</p>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                جماليات التناظر الهندسي العربي الممزوج بروح الخط الثلث والنسخ والمغربي.
              </p>
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
};
