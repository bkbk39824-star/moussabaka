import React, { useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Printer } from 'lucide-react';
import { GENERAL_SCHEDULE } from '../data/programAndIntro';

export type ProgramPageId =
  | 'seg-1'
  | 'seg-2'
  | 'seg-3'
  | 'seg-4'
  | 'seg-5'
  | 'seg-6'
  | 'seg-7'
  | 'print_center';

export const SEGMENT_IDS: ProgramPageId[] = [
  'seg-1',
  'seg-2',
  'seg-3',
  'seg-4',
  'seg-5',
  'seg-6',
  'seg-7'
];

interface ProgramSidebarProps {
  activePage: ProgramPageId;
  onSelectPage: (page: ProgramPageId) => void;
}

export const ProgramSidebar: React.FC<ProgramSidebarProps> = ({
  activePage,
  onSelectPage
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeIndex = SEGMENT_IDS.indexOf(activePage);
  const currentTitle =
    activeIndex >= 0
      ? GENERAL_SCHEDULE[activeIndex].segment
      : 'مركز الطباعة والشهادات';

  return (
    <aside
      aria-label="البرنامج العام للاحتفال المدرسي"
      className="no-print w-full lg:w-80 shrink-0"
    >
      {/* Mobile Accordion Toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen((o) => !o)}
        className="flex lg:hidden w-full items-center justify-between gap-3 rounded-xl border border-[#E5B84B]/40 bg-[#0B1528] px-4 py-3 text-right cursor-pointer"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#E5B84B]">
            البرنامج العام للاحتفال المدرسي (7 فقرات)
          </p>
          <p className="text-sm font-bold text-[#FFFFFF] truncate">{currentTitle}</p>
        </div>
        {mobileOpen ? (
          <ChevronUp className="h-5 w-5 text-[#E5B84B] shrink-0" />
        ) : (
          <ChevronDown className="h-5 w-5 text-[#E5B84B] shrink-0" />
        )}
      </button>

      {/* Sidebar Panel */}
      <div
        className={`${
          mobileOpen ? 'block mt-3' : 'hidden'
        } lg:block lg:sticky lg:top-[76px] rounded-xl border border-[#263B61] bg-[#0B1528] p-4 space-y-4`}
      >
        <div className="border-b border-[#1E3256] pb-3 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E5B84B]">
            <Calendar className="h-3.5 w-3.5" />
            <span>18 دجنبر · البرنامج الزمني</span>
          </div>
          <h2 className="font-serif text-lg font-bold text-[#FFFFFF]">
            البرنامج العام للاحتفال المدرسي
          </h2>
          <p className="text-[11px] text-[#94A3B8]">
            اختر أي فقرة لفتح صفحتها المستقلة على المنصة
          </p>
        </div>

        <nav aria-label="فقرات البرنامج" className="space-y-2">
          {GENERAL_SCHEDULE.map((item, idx) => {
            const segId = SEGMENT_IDS[idx];
            const isActive = activePage === segId;
            return (
              <button
                key={segId}
                type="button"
                onClick={() => {
                  onSelectPage(segId);
                  setMobileOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full text-right rounded-lg border p-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#E5B84B] bg-[#162747]'
                    : 'border-[#1E3256] bg-[#0F1D36] hover:border-[#3B5584]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      isActive ? 'text-[#E5B84B]' : 'text-[#94A3B8]'
                    }`}
                  >
                    0{idx + 1} · {item.time}
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      isActive ? 'text-[#34D399]' : 'text-[#64748B]'
                    }`}
                  >
                    {item.duration}
                  </span>
                </div>
                <p
                  className={`mt-1 text-xs sm:text-[13px] font-bold leading-snug ${
                    isActive ? 'text-[#FFFFFF]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {item.segment}
                </p>
                <p className="mt-1 text-[11px] text-[#94A3B8] truncate">
                  {item.responsible}
                </p>
              </button>
            );
          })}
        </nav>

        <div className="pt-2 border-t border-[#1E3256]">
          <button
            type="button"
            onClick={() => {
              onSelectPage('print_center');
              setMobileOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`w-full flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              activePage === 'print_center'
                ? 'border-[#E5B84B] bg-[#E5B84B] text-[#081020]'
                : 'border-[#2C426B] bg-[#101D36] text-[#E5B84B] hover:border-[#E5B84B]'
            }`}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>مركز الطباعة والشهادات (A4)</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
