import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ProgramPageId } from './ProgramSidebar';

interface TopBarProps {
  activePage: ProgramPageId;
  onSelectPage: (page: ProgramPageId) => void;
  onOpenPrintCenter: () => void;
}

const NAV_ITEMS: { id: ProgramPageId; label: string }[] = [
  { id: 'seg-2', label: 'الافتتاح الرسمي' },
  { id: 'seg-3', label: 'الجولة الأولى (1–5)' },
  { id: 'seg-5', label: 'نصف النهائي (6–10)' },
  { id: 'seg-6', label: 'النهائي والألعاب' },
  { id: 'seg-7', label: 'التتويج والترتيب' }
];

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  onSelectPage,
  onOpenPrintCenter
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: ProgramPageId) => {
    onSelectPage(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E5B84B]/20 bg-[#081020]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('seg-1')}
          className="font-serif text-2xl font-bold tracking-tight text-[#E5B84B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5B84B]"
        >
          ديوان الضاد
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5B84B] ${
                  isActive
                    ? 'text-[#E5B84B] font-semibold'
                    : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#E5B84B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPrintCenter}
            className={`hidden sm:inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B84B] ${
              activePage === 'print_center'
                ? 'bg-[#FFFFFF] text-[#081020]'
                : 'bg-[#E5B84B] text-[#081020] hover:bg-[#F3CA63]'
            }`}
          >
            الطباعة والشهادات
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-md border border-[#263B61] p-2 text-[#F8FAFC] hover:bg-[#101D36] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#263B61] bg-[#0B1528] px-6 py-4">
          <nav className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`text-right py-2.5 px-3 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E5B84B]/15 text-[#E5B84B] font-semibold'
                      : 'text-[#CBD5E1] hover:bg-[#162747]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPrintCenter();
              }}
              className="mt-2 rounded-md bg-[#E5B84B] px-4 py-2.5 text-sm font-semibold text-[#081020] text-center cursor-pointer"
            >
              الطباعة والشهادات
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
