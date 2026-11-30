import React, { useMemo } from 'react';
import { Bell, Minus, Plus, Volume2, VolumeX } from 'lucide-react';
import { Team } from '../types/competition';
import { playBuzzerSound, playClickSound, playPointAwardSound } from '../utils/soundEngine';

interface LiveStageScoreboardProps {
  teams: Team[];
  activeTeamId?: string;
  onSelectActiveTeam?: (teamId: string) => void;
  onQuickAdjustPoints: (teamId: string, delta: number) => void;
  soundMuted: boolean;
  onToggleMute: () => void;
}

export const LiveStageScoreboard: React.FC<LiveStageScoreboardProps> = ({
  teams,
  activeTeamId,
  onSelectActiveTeam,
  onQuickAdjustPoints,
  soundMuted,
  onToggleMute
}) => {
  const ranked = useMemo(() => {
    return [...teams]
      .map((t) => ({
        ...t,
        total: Object.values(t.scoresByRound).reduce((a, b) => a + b, 0) + t.bonusPoints
      }))
      .sort((a, b) => b.total - a.total);
  }, [teams]);

  return (
    <section
      aria-label="منصات الفرق ولوحة النقاط الحية"
      className="no-print rounded-xl border border-[#263B61] bg-[#0B1528] p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3256] pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-lg font-bold text-[#F8FAFC]">
            منصات الفرق المتنافسة
          </h2>
          <span className="text-xs text-[#94A3B8]">
            اضغط على منصة الفريق لتسليط الضوء عليه أثناء الإجابة
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={playBuzzerSound}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#E5B84B]/10 px-3 py-1.5 text-xs font-semibold text-[#E5B84B] hover:bg-[#E5B84B]/20 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Bell className="h-3.5 w-3.5" />
            <span>جرس المنصة</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleMute();
              if (soundMuted) playClickSound();
            }}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              soundMuted
                ? 'border-[#334155] bg-[#0F1D36] text-[#94A3B8]'
                : 'border-[#10B981]/40 bg-[#10B981]/10 text-[#34D399]'
            }`}
          >
            {soundMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{soundMuted ? 'الصوت مكتوم' : 'صوت البث مفعّل'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {ranked.map((team, idx) => {
          const isSelected = activeTeamId === team.id;
          return (
            <div
              key={team.id}
              onClick={() => {
                if (onSelectActiveTeam) {
                  playClickSound();
                  onSelectActiveTeam(team.id);
                }
              }}
              className={`rounded-lg border p-3 transition-all duration-150 ${
                onSelectActiveTeam ? 'cursor-pointer' : ''
              } ${
                isSelected
                  ? 'border-[#E5B84B] bg-[#162747]'
                  : 'border-[#1E3256] bg-[#0F1D36] hover:border-[#3B5584]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono font-bold text-[#E5B84B] tabular-nums">
                  المركز {idx + 1}
                </span>
                <span className={isSelected ? 'font-semibold text-[#34D399]' : 'text-[#94A3B8] truncate max-w-[80px]'}>
                  {isSelected ? 'على المنصة' : team.captain}
                </span>
              </div>

              <p className="mt-1 font-serif text-sm font-bold text-[#F8FAFC] truncate">
                {team.name}
              </p>

              <div className="mt-2.5 flex items-center justify-between gap-1 pt-2 border-t border-[#1E3256]">
                <span
                  className={`font-mono text-2xl font-bold tabular-nums ${
                    isSelected ? 'text-[#E5B84B]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {team.total}
                </span>

                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label={`إنقاص نقطة من ${team.name}`}
                    onClick={() => {
                      playClickSound();
                      onQuickAdjustPoints(team.id, -1);
                    }}
                    className="rounded border border-[#2C426B] bg-[#081020] p-1 text-[#CBD5E1] hover:bg-[#1E3256] cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`إضافة نقطة إلى ${team.name}`}
                    onClick={() => {
                      playPointAwardSound();
                      onQuickAdjustPoints(team.id, 1);
                    }}
                    className="rounded border border-[#10B981]/50 bg-[#10B981] p-1 text-[#081020] hover:bg-[#34D399] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
