import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { ALL_COMPETITIONS } from '../data/allCompetitions';
import { FESTIVAL_TRACKS } from '../data/festivalChallenges';
import { Team } from '../types/competition';

export type PrintDocTab =
  | 'questions'
  | 'answer_key'
  | 'festival_cards'
  | 'festival_answers'
  | 'scoring_sheet'
  | 'certificate';

interface CertificateDraft {
  schoolName: string;
  recipientName: string;
  captainOrMember: string;
  rankTitle: string;
  directorName: string;
  eventDate: string;
}

interface PrintAndCertificatesProps {
  teams: Team[];
  initialTab?: PrintDocTab;
  certificateDraft: CertificateDraft;
  onUpdateCertificate: (patch: Partial<CertificateDraft>) => void;
}

const CHOICE_LETTERS = ['أ', 'ب', 'ج', 'د'];

export const PrintAndCertificates: React.FC<PrintAndCertificatesProps> = ({
  teams,
  initialTab = 'questions',
  certificateDraft,
  onUpdateCertificate
}) => {
  const [docTab, setDocTab] = useState<PrintDocTab>(initialTab);
  const [selectedCompFilter, setSelectedCompFilter] = useState<string>(ALL_COMPETITIONS[0].id);
  const [selectedTrackFilter, setSelectedTrackFilter] = useState<string>('all');

  const visibleCompetitions =
    selectedCompFilter === 'all'
      ? ALL_COMPETITIONS
      : ALL_COMPETITIONS.filter((c) => c.id === selectedCompFilter);

  const visibleFestivalTracks =
    selectedTrackFilter === 'all'
      ? FESTIVAL_TRACKS
      : FESTIVAL_TRACKS.filter((t) => t.id === selectedTrackFilter);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Screen-only Controls Header */}
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1E3256] pb-6">
        <div>
          <p className="text-xs font-medium text-[#E5B84B]">مركز النماذج الجاهزة والطباعة</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
            أوراق الأسئلة، مفتاح الإجابات، والشهادات التقديرية
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            اختر الوثيقة المطلوبة ثم اضغط «طباعة / حفظ PDF» للحصول على نسخة A4 منسّقة وخالية من أزرار الشاشة.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 rounded-md bg-[#E5B84B] px-6 py-3 text-sm font-bold text-[#081020] hover:bg-[#F3CA63] self-start lg:self-auto cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>طباعة الوثيقة / حفظ بصيغة PDF</span>
        </button>
      </div>

      {/* Document Type Switcher */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-md border border-[#1E3256] bg-[#0B1528] p-1">
          {(
            [
              { id: 'questions', label: 'أوراق الأسئلة (150)' },
              { id: 'answer_key', label: 'مفتاح الإجابات (150)' },
              { id: 'festival_cards', label: 'بطاقات المهرجان (50)' },
              { id: 'festival_answers', label: 'إجابات المهرجان المنفصلة' },
              { id: 'scoring_sheet', label: 'شبكة التنقيط' },
              { id: 'certificate', label: 'شهادة تقديرية' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDocTab(tab.id)}
              className={`rounded px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                docTab === tab.id
                  ? 'bg-[#E5B84B] text-[#081020] font-bold'
                  : 'text-[#94A3B8] hover:text-[#FFFFFF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {(docTab === 'questions' || docTab === 'answer_key') && (
          <div className="flex items-center gap-2">
            <label htmlFor="print-comp-filter" className="text-xs font-medium text-[#CBD5E1]">
              نطاق المسابقة:
            </label>
            <select
              id="print-comp-filter"
              value={selectedCompFilter}
              onChange={(e) => setSelectedCompFilter(e.target.value)}
              className="rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-1.5 text-xs font-medium text-[#FFFFFF]"
            >
              <option value="all">جميع المسابقات العشر (150 سؤالاً)</option>
              {ALL_COMPETITIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.number}. {c.domain}
                </option>
              ))}
            </select>
          </div>
        )}

        {(docTab === 'festival_cards' || docTab === 'festival_answers') && (
          <div className="flex items-center gap-2">
            <label htmlFor="print-track-filter" className="text-xs font-medium text-[#CBD5E1]">
              مسار المهرجان:
            </label>
            <select
              id="print-track-filter"
              value={selectedTrackFilter}
              onChange={(e) => setSelectedTrackFilter(e.target.value)}
              className="rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-1.5 text-xs font-medium text-[#FFFFFF]"
            >
              <option value="all">جميع المسارات الخمسة (50 بطاقة)</option>
              {FESTIVAL_TRACKS.map((t) => (
                <option key={t.id} value={t.id}>
                  0{t.number}. {t.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 1. PRINTABLE QUESTION WORKSHEETS (NO ANSWERS) */}
      {docTab === 'questions' && (
        <div className="space-y-10 text-[#1C1917]">
          {visibleCompetitions.map((comp, compIndex) => (
            <article
              key={comp.id}
              className={`print-sheet rounded-lg border border-[#E4DDD0] bg-[#FFFFFF] text-[#1C1917] p-8 sm:p-10 space-y-6 ${
                compIndex > 0 ? 'print-page-break' : ''
              }`}
            >
              {/* Printable Exam Header */}
              <header className="border-b-2 border-[#1C1917] pb-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
                  <span>الاحتفال باليوم العالمي للغة العربية · 18 دجنبر</span>
                  <span>ورقة الأسئلة الرسمية (نسخة المتسابقين)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
                    {comp.number}. {comp.title}
                  </h2>
                  <span className="font-mono text-xs text-[#1C1917] tabular-nums">
                    المجموع: 30 نقطة · المدة: {comp.durationMinutes} دقيقة
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-[#44403C]">
                  <div className="border-b border-dotted border-[#A8A29E] pb-1">
                    اسم الفريق: ............................................
                  </div>
                  <div className="border-b border-dotted border-[#A8A29E] pb-1">
                    قائد الفريق: ...........................................
                  </div>
                  <div className="border-b border-dotted border-[#A8A29E] pb-1">
                    النقطة المحصلة: ............. / 30
                  </div>
                </div>
              </header>

              {/* Questions */}
              <div className="space-y-5">
                {comp.questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="print-break-inside-avoid border-b border-[#E4DDD0] pb-4 last:border-b-0 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs text-[#78716C]">
                      <span className="font-semibold text-[#1C1917]">
                        السؤال {qIdx + 1} ({q.difficulty})
                      </span>
                      <span className="font-mono tabular-nums">{q.points} ن</span>
                    </div>
                    <p className="font-serif text-base sm:text-lg font-bold text-[#1C1917] whitespace-pre-line">
                      {q.prompt}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-[#1C1917]">
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-start gap-2 py-0.5">
                          <span className="font-mono font-semibold text-[#57534E]">
                            {CHOICE_LETTERS[optIdx]})
                          </span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tie-breaker */}
              <footer className="print-break-inside-avoid rounded border border-[#D6CEBE] bg-[#FBF9F5] p-4 space-y-1.5">
                <p className="text-xs font-bold text-[#926C15]">
                  تحدي إضافي لكسر التعادل ({comp.tieBreaker.points} نقاط):
                </p>
                <p className="font-serif text-base font-bold text-[#1C1917]">
                  {comp.tieBreaker.prompt}
                </p>
                <p className="pt-3 border-b border-dotted border-[#A8A29E] text-xs text-[#78716C]">
                  الإجابة:
                </p>
              </footer>
            </article>
          ))}
        </div>
      )}

      {/* 2. SEPARATE PRINTABLE ANSWER KEY */}
      {docTab === 'answer_key' && (
        <div className="space-y-10 text-[#1C1917]">
          {visibleCompetitions.map((comp, compIndex) => (
            <article
              key={comp.id}
              className={`print-sheet rounded-lg border border-[#E4DDD0] bg-[#FFFFFF] text-[#1C1917] p-8 sm:p-10 space-y-6 ${
                compIndex > 0 ? 'print-page-break' : ''
              }`}
            >
              <header className="border-b-2 border-[#14532D] pb-4 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#14532D]">
                    مفتاح الإجابات الرسمي — نسخة لجنة التصحيح والتحكيم
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#1C1917]">
                    {comp.number}. {comp.title}
                  </h2>
                </div>
                <span className="text-xs text-[#78716C]">18 دجنبر</span>
              </header>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#D6CEBE] bg-[#F3EFE6]">
                      <th className="py-2.5 px-3 font-semibold">#</th>
                      <th className="py-2.5 px-3 font-semibold">المستوى</th>
                      <th className="py-2.5 px-3 font-semibold">الرمز</th>
                      <th className="py-2.5 px-3 font-semibold">الجواب الصحيح</th>
                      <th className="py-2.5 px-3 font-semibold">التفسير المختصر</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DDD0]">
                    {comp.questions.map((q, idx) => (
                      <tr key={q.id} className="print-break-inside-avoid">
                        <td className="py-2.5 px-3 font-mono tabular-nums">{idx + 1}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">{q.difficulty}</td>
                        <td className="py-2.5 px-3 font-bold text-[#14532D]">
                          ({CHOICE_LETTERS[q.correctIndex]})
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#1C1917]">
                          {q.options[q.correctIndex]}
                        </td>
                        <td className="py-2.5 px-3 text-[#57534E] leading-relaxed">
                          {q.explanation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="print-break-inside-avoid rounded border border-[#14532D]/30 bg-[#FBF9F5] p-4 space-y-1 text-xs sm:text-sm">
                <p className="font-bold text-[#14532D]">جواب تحدي كسر التعادل:</p>
                <p className="font-semibold text-[#1C1917]">{comp.tieBreaker.answer}</p>
                <p className="text-[#57534E]">{comp.tieBreaker.explanation}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 3. PRINTABLE SCORING SHEET & TEAM STANDINGS */}
      {docTab === 'scoring_sheet' && (
        <article className="print-sheet rounded-lg border border-[#E4DDD0] bg-[#FFFFFF] text-[#1C1917] p-8 sm:p-10 space-y-6">
          <header className="border-b-2 border-[#1C1917] pb-4 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#78716C]">اليوم العالمي للغة العربية · 18 دجنبر</p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#1C1917]">
                شبكة التنقيط الرسمية ومحضر الترتيب النهائي للفرق
              </h2>
            </div>
            <span className="text-xs text-[#57534E]">وثيقة لجنة التحكيم</span>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full border border-[#D6CEBE] text-right text-xs">
              <thead>
                <tr className="bg-[#F3EFE6] border-b border-[#D6CEBE]">
                  <th className="border-l border-[#D6CEBE] py-2.5 px-2 font-semibold">الفريق والقائد</th>
                  {ALL_COMPETITIONS.map((c) => (
                    <th
                      key={c.id}
                      className="border-l border-[#D6CEBE] py-2.5 px-1.5 text-center font-semibold"
                    >
                      {c.number}. {c.domain}
                    </th>
                  ))}
                  <th className="border-l border-[#D6CEBE] py-2.5 px-2 text-center font-semibold">
                    الألعاب
                  </th>
                  <th className="py-2.5 px-2 text-center font-semibold">المجموع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6CEBE]">
                {teams.map((t) => {
                  const total =
                    Object.values(t.scoresByRound).reduce((a, b) => a + b, 0) + t.bonusPoints;
                  return (
                    <tr key={t.id}>
                      <td className="border-l border-[#D6CEBE] py-3 px-2">
                        <p className="font-bold text-[#1C1917]">{t.name}</p>
                        <p className="text-[11px] text-[#78716C]">{t.captain}</p>
                      </td>
                      {ALL_COMPETITIONS.map((c) => (
                        <td
                          key={c.id}
                          className="border-l border-[#D6CEBE] py-3 px-1.5 text-center font-mono tabular-nums"
                        >
                          {t.scoresByRound[c.domain] ?? 0}
                        </td>
                      ))}
                      <td className="border-l border-[#D6CEBE] py-3 px-2 text-center font-mono tabular-nums">
                        {t.bonusPoints}
                      </td>
                      <td className="py-3 px-2 text-center font-mono font-bold text-[#14532D] tabular-nums">
                        {total}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-8 text-xs text-[#44403C]">
            <div className="border-t border-[#A8A29E] pt-2 text-center">توقيع رئيس لجنة التحكيم</div>
            <div className="border-t border-[#A8A29E] pt-2 text-center">توقيع منسق اللغة العربية</div>
            <div className="border-t border-[#A8A29E] pt-2 text-center">توقيع إدارة المؤسسة</div>
          </div>
        </article>
      )}

      {/* 4. CUSTOMIZABLE PRINTABLE CERTIFICATE */}
      {docTab === 'certificate' && (
        <div className="space-y-8">
          {/* Certificate Customizer Form (hidden when printing) */}
          <section className="no-print rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#E5B84B]">
              تخصيص بيانات الشهادة التقديرية قبل الطباعة
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="cert-school" className="block text-xs font-medium text-[#CBD5E1] mb-1">
                  اسم المؤسسة التعليمية
                </label>
                <input
                  id="cert-school"
                  type="text"
                  value={certificateDraft.schoolName}
                  onChange={(e) => onUpdateCertificate({ schoolName: e.target.value })}
                  className="w-full rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-sm text-[#FFFFFF]"
                />
              </div>
              <div>
                <label htmlFor="cert-recipient" className="block text-xs font-medium text-[#CBD5E1] mb-1">
                  اسم الفريق أو التلميذ المكرَّم
                </label>
                <input
                  id="cert-recipient"
                  type="text"
                  value={certificateDraft.recipientName}
                  onChange={(e) => onUpdateCertificate({ recipientName: e.target.value })}
                  className="w-full rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-sm text-[#FFFFFF]"
                />
              </div>
              <div>
                <label htmlFor="cert-captain" className="block text-xs font-medium text-[#CBD5E1] mb-1">
                  اسم القائد / الصفة
                </label>
                <input
                  id="cert-captain"
                  type="text"
                  value={certificateDraft.captainOrMember}
                  onChange={(e) => onUpdateCertificate({ captainOrMember: e.target.value })}
                  className="w-full rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-sm text-[#FFFFFF]"
                />
              </div>
              <div>
                <label htmlFor="cert-rank" className="block text-xs font-medium text-[#CBD5E1] mb-1">
                  المرتبة أو الاستحقاق
                </label>
                <input
                  id="cert-rank"
                  type="text"
                  value={certificateDraft.rankTitle}
                  onChange={(e) => onUpdateCertificate({ rankTitle: e.target.value })}
                  className="w-full rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-sm text-[#FFFFFF]"
                />
              </div>
              <div>
                <label htmlFor="cert-director" className="block text-xs font-medium text-[#CBD5E1] mb-1">
                  توقيع الإدارة / المشرف
                </label>
                <input
                  id="cert-director"
                  type="text"
                  value={certificateDraft.directorName}
                  onChange={(e) => onUpdateCertificate({ directorName: e.target.value })}
                  className="w-full rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-sm text-[#FFFFFF]"
                />
              </div>
              <div>
                <label htmlFor="cert-date" className="block text-xs font-medium text-[#CBD5E1] mb-1">
                  تاريخ الاحتفال
                </label>
                <input
                  id="cert-date"
                  type="text"
                  value={certificateDraft.eventDate}
                  onChange={(e) => onUpdateCertificate({ eventDate: e.target.value })}
                  className="w-full rounded-md border border-[#2C426B] bg-[#0B1528] px-3 py-2 text-sm text-[#FFFFFF]"
                />
              </div>
            </div>
          </section>

          {/* Printable Certificate Canvas */}
          <article className="print-sheet mx-auto max-w-[920px] rounded-lg border-4 border-double border-[#926C15] bg-[#FFFFFF] text-[#1C1917] p-8 sm:p-14 text-center space-y-7">
            <div className="border border-[#E4DDD0] p-6 sm:p-10 space-y-6">
              <div className="flex flex-col items-center space-y-3">
                <img
                  src="/src/assets/images/certificate_crest_ornament_1795937957143.jpg"
                  alt="شعار هندسي تراثي للشهادة"
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 rounded-full object-cover border border-[#D6CEBE]"
                />
                <p className="text-xs font-semibold tracking-wide text-[#78716C]">
                  {certificateDraft.schoolName}
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#14532D]">
                  شهادة تقدير واستحقاق
                </h2>
                <p className="text-xs font-medium text-[#926C15]">
                  بمناسبة الاحتفال باليوم العالمي للغة العربية · {certificateDraft.eventDate}
                </p>
              </div>

              <div className="space-y-4 py-4">
                <p className="text-base text-[#44403C]">
                  تتشرّف اللجنة التنظيمية وهيئة التدريس بمنح هذه الشهادة التقديرية إلى:
                </p>
                <p className="font-serif text-3xl sm:text-4xl font-bold text-[#1C1917]">
                  {certificateDraft.recipientName}
                </p>
                {certificateDraft.captainOrMember && (
                  <p className="text-sm text-[#57534E]">({certificateDraft.captainOrMember})</p>
                )}
                <p className="mx-auto max-w-xl text-base leading-[1.9] text-[#44403C]">
                  تقديراً للأداء اللغوي الرفيع، وسرعة البديهة، وروح التعاون المتميزة خلال مسابقات اللغة العربية، وإحرازه:
                </p>
                <p className="font-serif text-2xl font-bold text-[#926C15]">
                  «{certificateDraft.rankTitle}»
                </p>
              </div>

              <div className="grid grid-cols-2 gap-8 pt-6 border-t border-[#E4DDD0] text-sm text-[#44403C]">
                <div className="space-y-6">
                  <p className="font-semibold text-[#1C1917]">منسق الأنشطة الثقافية واللغوية</p>
                  <p className="text-xs text-[#78716C]">التوقيع والختم</p>
                </div>
                <div className="space-y-6">
                  <p className="font-semibold text-[#1C1917]">{certificateDraft.directorName}</p>
                  <p className="text-xs text-[#78716C]">{certificateDraft.eventDate}</p>
                </div>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* 5. PRINTABLE FESTIVAL CHALLENGE CARDS (50 CARDS WITHOUT ANSWERS) */}
      {docTab === 'festival_cards' && (
        <div className="space-y-10 text-[#1C1917]">
          {visibleFestivalTracks.map((track, trackIdx) => (
            <section
              key={track.id}
              className={`space-y-6 ${trackIdx > 0 ? 'print-page-break' : ''}`}
            >
              <header className="print-sheet rounded-lg border-b-2 border-[#1C1917] bg-[#FFFFFF] text-[#1C1917] p-6 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#926C15]">
                    بطاقات المهرجان الثقافي اللغوي · 18 دجنبر (نسخة العرض والقص بدون إجابات)
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#1C1917]">
                    المسار 0{track.number}: {track.title}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#57534E] tabular-nums">
                  {track.cards.length} بطاقات
                </span>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {track.cards.map((card) => (
                  <article
                    key={card.id}
                    className="print-sheet print-break-inside-avoid rounded-lg border border-dashed border-[#A8A29E] bg-[#FFFFFF] text-[#1C1917] p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-2 text-xs text-[#78716C]">
                        <span className="font-mono font-bold text-[#14532D] tabular-nums">
                          بطاقة #{card.cardNumber} · {card.categoryLabel}
                        </span>
                        <span className="font-mono text-[#926C15] tabular-nums">
                          {card.timeLimitSeconds} ث · {card.points} ن
                        </span>
                      </div>
                      <p className="font-serif text-lg font-bold leading-relaxed text-[#1C1917] whitespace-pre-line">
                        {card.question}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E4DDD0] flex items-center justify-between text-[11px] text-[#78716C]">
                      <span>المهارة: {card.skillFocus}</span>
                      <span>المستوى: {card.difficulty}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* 6. SEPARATE PRINTABLE FESTIVAL ANSWERS & EXPLANATIONS FILE */}
      {docTab === 'festival_answers' && (
        <div className="space-y-10 text-[#1C1917]">
          {visibleFestivalTracks.map((track, trackIdx) => (
            <article
              key={track.id}
              className={`print-sheet rounded-lg border border-[#E4DDD0] bg-[#FFFFFF] text-[#1C1917] p-8 space-y-5 ${
                trackIdx > 0 ? 'print-page-break' : ''
              }`}
            >
              <header className="border-b-2 border-[#14532D] pb-4 flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#14532D]">
                    الملف المنفصل لإجابات وتفسيرات بطاقات المهرجان — نسخة المحكمين
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold text-[#1C1917]">
                    المسار 0{track.number}: {track.title}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#57534E] tabular-nums">
                  {track.cards.length} حلول مفصلة
                </span>
              </header>

              <div className="space-y-4">
                {track.cards.map((card) => (
                  <div
                    key={card.id}
                    className="print-break-inside-avoid rounded border border-[#E4DDD0] bg-[#FBF9F5] p-4 space-y-1.5 text-xs sm:text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
                      <span className="font-mono font-bold text-[#1C1917] tabular-nums">
                        بطاقة #{card.cardNumber} · {card.categoryLabel}
                      </span>
                      <span className="font-mono font-semibold text-[#926C15] tabular-nums">
                        {card.points} نقاط
                      </span>
                    </div>
                    <p className="font-bold text-[#14532D] leading-relaxed">
                      الجواب: {card.answer}
                    </p>
                    <p className="text-[#44403C] leading-relaxed">
                      التفسير: {card.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
