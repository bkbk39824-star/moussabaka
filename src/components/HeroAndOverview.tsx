import React from 'react';
import { ArrowLeft, Printer, Tv } from 'lucide-react';
import {
  GENERAL_SCHEDULE,
  INTRO_SECTION,
  OBJECTIVES_LIST,
  SCORING_RULES
} from '../data/programAndIntro';
import { ALL_COMPETITIONS } from '../data/allCompetitions';
import { ProgramPageId } from './ProgramSidebar';

interface HeroAndOverviewProps {
  onNavigate: (section: ProgramPageId, competitionId?: string) => void;
}

export const HeroAndOverview: React.FC<HeroAndOverviewProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 space-y-16">
      {/* Studio Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch border-b border-[#1E3256] pb-12">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E5B84B]">
              <span>اليوم العالمي للغة العربية</span>
              <span aria-hidden="true">·</span>
              <span>18 دجنبر</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#94A3B8]">الدليل التربوي المتكامل للأنشطة والمسابقات</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-[1.25] text-[#FFFFFF] [text-wrap:balance]">
              {INTRO_SECTION.title}
            </h1>

            <p className="text-base sm:text-lg leading-[1.85] text-[#CBD5E1] max-w-2xl">
              {INTRO_SECTION.historicalNote}
            </p>
          </div>

          <div className="space-y-6">
            <div className="border-y border-[#1E3256] py-5">
              <p className="font-serif text-xl sm:text-2xl text-[#E5B84B] leading-relaxed">
                {INTRO_SECTION.quote.text}
              </p>
              <p className="mt-1.5 text-xs text-[#94A3B8]">{INTRO_SECTION.quote.author}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('seg-3')}
                className="inline-flex items-center gap-2 rounded-md bg-[#E5B84B] px-6 py-3 text-sm font-bold text-[#081020] transition-colors hover:bg-[#F3CA63] cursor-pointer"
              >
                <Tv className="h-4 w-4" />
                <span>دخول استوديو المسابقات المباشر</span>
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('seg-6')}
                className="inline-flex items-center gap-2 rounded-md border border-[#E5B84B]/50 bg-[#0F1D36] px-5 py-3 text-sm font-semibold text-[#E5B84B] transition-colors hover:bg-[#162747] cursor-pointer"
              >
                <span>الجولة النهائية وبطاقات المهرجان (50)</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('print_center')}
                className="inline-flex items-center gap-2 rounded-md border border-[#2C426B] bg-[#0B1528] px-5 py-3 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#E5B84B] cursor-pointer"
              >
                <Printer className="h-4 w-4 text-[#E5B84B]" />
                <span>الطباعة والشهادات</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-[#E5B84B]/40 bg-[#0F1D36]">
            <img
              src="/src/assets/images/tv_quiz_studio_stage_1795940427589.jpg"
              alt="استوديو المسابقات الثقافية واللغوية لليوم العالمي للغة العربية"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081020]/95 via-[#081020]/60 to-transparent p-6 text-[#F8FAFC]">
              <p className="font-serif text-lg font-bold text-[#E5B84B]">
                مهرجان ديوان الضاد التلفزيوني
              </p>
              <p className="mt-1 text-xs text-[#CBD5E1]">
                برنامج مسابقات متكامل جاهز للعرض على شاشات القاعات والمؤسسات التعليمية
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Operational Summary Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6 border-b border-[#1E3256] pb-10">
        <div className="space-y-1">
          <p className="text-xs text-[#94A3B8]">المسابقات التخصصية</p>
          <p className="font-mono text-3xl font-bold text-[#E5B84B] tabular-nums">10</p>
          <p className="text-xs text-[#CBD5E1]">مجالات لغوية وثقافية متكاملة</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#94A3B8]">مجموع الأسئلة والبطاقات</p>
          <p className="font-mono text-3xl font-bold text-[#FFFFFF] tabular-nums">210</p>
          <p className="text-xs text-[#CBD5E1]">160 سؤالاً أساسياً + 50 بطاقة مهرجان</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#94A3B8]">الألعاب الجماعية التفاعلية</p>
          <p className="font-mono text-3xl font-bold text-[#34D399] tabular-nums">8</p>
          <p className="text-xs text-[#CBD5E1]">أنشطة حيوية بين الفرق على الخشبة</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#94A3B8]">الشهادات ونماذج الطباعة</p>
          <p className="font-mono text-3xl font-bold text-[#E5B84B] tabular-nums">A4</p>
          <p className="text-xs text-[#CBD5E1]">بطاقات وأوراق ومفاتيح إجابات منفصلة</p>
        </div>
      </section>

      {/* Introduction Essay & Educational Objectives */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-[#1E3256] pb-14">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#E5B84B]">القسم الأول · التقديم</p>
          <h2 className="font-serif text-3xl font-bold text-[#FFFFFF]">
            رسالة الاحتفال باليوم العالمي للضاد
          </h2>
          <div className="space-y-4 text-[15px] leading-[1.9] text-[#CBD5E1]">
            {INTRO_SECTION.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
          <div className="overflow-hidden rounded-xl border border-[#263B61] bg-[#0F1D36]">
            <img
              src="/src/assets/images/competition_stage_banner_1795937957735.jpg"
              alt="قاعة مطالعة وتراث ثقافي عربي"
              referrerPolicy="no-referrer"
              className="h-48 w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#E5B84B]">القسم الثاني · الغايات التربوية</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#FFFFFF]">
              أهداف المسابقات الثقافية واللغوية
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {OBJECTIVES_LIST.map((obj) => (
              <div
                key={obj.index}
                className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 space-y-2.5"
              >
                <span className="font-mono text-sm font-semibold text-[#E5B84B] tabular-nums">
                  {obj.index}
                </span>
                <h3 className="font-serif text-xl font-bold text-[#FFFFFF]">
                  {obj.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#CBD5E1]">
                  {obj.description}
                </p>
              </div>
            ))}
          </div>

          {/* Competition Scoring Rules */}
          <div className="rounded-xl border border-[#263B61] bg-[#0B1528] p-6 space-y-4">
            <h3 className="font-serif text-xl font-bold text-[#FFFFFF]">
              قواعد احتساب النقاط والانضباط التنافسي
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SCORING_RULES.map((rule, idx) => (
                <div key={idx} className="space-y-1">
                  <p className="text-sm font-semibold text-[#34D399]">{rule.title}</p>
                  <p className="text-xs leading-relaxed text-[#CBD5E1]">{rule.points}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* General Event Schedule */}
      <section className="space-y-6 border-b border-[#1E3256] pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#E5B84B]">القسم الثالث · التنظيم الزمني</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#FFFFFF]">
              البرنامج العام للاحتفال المدرسي (18 دجنبر)
            </h2>
          </div>
          <p className="text-xs text-[#94A3B8]">
            مدة البرنامج المقترح: 4 ساعات و45 دقيقة · قابل للتعديل حسب إيقاع المؤسسة
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#263B61] bg-[#0F1D36]">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-[#1E3256] bg-[#0B1528] text-[#CBD5E1]">
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">التوقيت</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">المدة</th>
                <th className="py-3.5 px-4 font-semibold">الفقرة والنشاط</th>
                <th className="py-3.5 px-4 font-semibold">التفاصيل التنظيمية</th>
                <th className="py-3.5 px-4 font-semibold whitespace-nowrap">الجهة المشرفة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3256]">
              {GENERAL_SCHEDULE.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#162747]/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs font-medium text-[#E5B84B] whitespace-nowrap tabular-nums">
                    {row.time}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#94A3B8] whitespace-nowrap tabular-nums">
                    {row.duration}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#FFFFFF]">{row.segment}</td>
                  <td className="py-3.5 px-4 text-[#CBD5E1] leading-relaxed">{row.details}</td>
                  <td className="py-3.5 px-4 text-xs text-[#94A3B8] whitespace-nowrap">
                    {row.responsible}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Directory of the 10 Competition Profile Cards */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#E5B84B]">القسم الرابع · بطاقات التعريف</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#FFFFFF]">
              فهرس المسابقات العشر التخصصية
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('seg-3')}
            className="text-sm font-medium text-[#E5B84B] hover:underline cursor-pointer self-start sm:self-auto"
          >
            فتح جميع الأسئلة في استوديو البث ←
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ALL_COMPETITIONS.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => onNavigate(comp.number <= 5 ? 'seg-3' : 'seg-5', comp.id)}
              className="group text-right rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 transition-colors hover:border-[#E5B84B] hover:bg-[#162747] cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>
                  المسابقة {comp.number} · {comp.domain}
                </span>
                <span className="font-mono tabular-nums">
                  {comp.questions.length} سؤالاً · {comp.durationMinutes} د
                </span>
              </div>
              <h3 className="mt-2 font-serif text-2xl font-bold text-[#FFFFFF] group-hover:text-[#E5B84B] transition-colors">
                {comp.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#CBD5E1] leading-relaxed">
                {comp.description}
              </p>
              <p className="mt-4 text-xs font-medium text-[#34D399]">
                {comp.scoringSummary}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
