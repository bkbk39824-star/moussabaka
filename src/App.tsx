import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { ProgramPageId, ProgramSidebar, SEGMENT_IDS } from './components/ProgramSidebar';
import {
  SegmentCulturalBreakPage,
  SegmentOpeningPage,
  SegmentPager,
  SegmentReceptionPage,
  SegmentShellHeader
} from './components/ProgramSegmentPages';
import { CompetitionsExplorer } from './components/CompetitionsExplorer';
import { FestivalCardsArena } from './components/FestivalCardsArena';
import { TeamGamesArena } from './components/TeamGamesArena';
import { TournamentAndScoreboard } from './components/TournamentAndScoreboard';
import { PrintAndCertificates, PrintDocTab } from './components/PrintAndCertificates';
import { ALL_COMPETITIONS } from './data/allCompetitions';
import { GENERAL_SCHEDULE, INITIAL_BRACKET, INITIAL_TEAMS } from './data/programAndIntro';
import { Team, TournamentMatch } from './types/competition';
import { setSoundMuted as applySoundMuted } from './utils/soundEngine';

const STORAGE_TEAMS_KEY = 'diwan_adad_teams_v1';
const STORAGE_BRACKET_KEY = 'diwan_adad_bracket_v1';

export default function App() {
  const [activePage, setActivePage] = useState<ProgramPageId>('seg-1');
  const [selectedCompetitionId, setSelectedCompetitionId] = useState<string>(ALL_COMPETITIONS[0].id);
  const [seg6Tab, setSeg6Tab] = useState<'team_games' | 'festival_cards'>('team_games');
  const [printTab, setPrintTab] = useState<PrintDocTab>('questions');
  const [soundMuted, setSoundMuted] = useState(false);

  const handleToggleMute = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      applySoundMuted(next);
      return next;
    });
  };

  const [teams, setTeams] = useState<Team[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TEAMS_KEY);
      if (saved) return JSON.parse(saved) as Team[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_TEAMS;
  });

  const [bracket, setBracket] = useState<TournamentMatch[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BRACKET_KEY);
      if (saved) return JSON.parse(saved) as TournamentMatch[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_BRACKET;
  });

  const [certificateDraft, setCertificateDraft] = useState({
    schoolName: 'المؤسسة التعليمية — النادي الثقافي والأدبي',
    recipientName: INITIAL_TEAMS[0].name,
    captainOrMember: `بقيادة: ${INITIAL_TEAMS[0].captain}`,
    rankTitle: 'المركز الأول — بطل درع الضاد',
    directorName: 'مدير المؤسسة التربوية',
    eventDate: '18 دجنبر'
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TEAMS_KEY, JSON.stringify(teams));
    } catch {
      // ignore storage errors
    }
  }, [teams]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BRACKET_KEY, JSON.stringify(bracket));
    } catch {
      // ignore storage errors
    }
  }, [bracket]);

  const handleSelectPage = (page: ProgramPageId) => {
    if (page === 'seg-3') {
      setSelectedCompetitionId(ALL_COMPETITIONS[0].id);
    } else if (page === 'seg-5') {
      setSelectedCompetitionId(ALL_COMPETITIONS[5].id);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAwardRoundPoints = (teamId: string, domain: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const current = t.scoresByRound[domain] ?? 0;
        return {
          ...t,
          scoresByRound: {
            ...t.scoresByRound,
            [domain]: Math.max(0, current + delta)
          }
        };
      })
    );
  };

  const handleUpdateRoundScore = (teamId: string, domain: string, value: number) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              scoresByRound: {
                ...t.scoresByRound,
                [domain]: value
              }
            }
          : t
      )
    );
  };

  const handleAwardBonus = (teamId: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, bonusPoints: Math.max(0, t.bonusPoints + delta) } : t
      )
    );
  };

  const handleUpdateTeam = (teamId: string, patch: Partial<Team>) => {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, ...patch } : t)));
  };

  const handleAddTeam = (name: string, captain: string, motto: string) => {
    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name,
      captain,
      motto,
      membersCount: 5,
      scoresByRound: {},
      bonusPoints: 0
    };
    setTeams((prev) => [...prev, newTeam]);
  };

  const handleRemoveTeam = (teamId: string) => {
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
  };

  const handleUpdateMatch = (matchId: string, patch: Partial<TournamentMatch>) => {
    setBracket((prev) => prev.map((m) => (m.id === matchId ? { ...m, ...patch } : m)));
  };

  const handleResetAll = () => {
    setTeams(INITIAL_TEAMS);
    setBracket(INITIAL_BRACKET);
  };

  const handleOpenCertificateForTeam = (
    teamName: string,
    captain: string,
    rankLabel: string
  ) => {
    setCertificateDraft((prev) => ({
      ...prev,
      recipientName: teamName,
      captainOrMember: `بقيادة: ${captain}`,
      rankTitle: rankLabel
    }));
    setPrintTab('certificate');
    setActivePage('print_center');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPrintFestivalCards = (mode: 'cards' | 'answers') => {
    setPrintTab(mode === 'cards' ? 'festival_cards' : 'festival_answers');
    setActivePage('print_center');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentSegIndex = SEGMENT_IDS.indexOf(activePage);
  const prevSegId = currentSegIndex > 0 ? SEGMENT_IDS[currentSegIndex - 1] : undefined;
  const nextSegId =
    currentSegIndex >= 0 && currentSegIndex < SEGMENT_IDS.length - 1
      ? SEGMENT_IDS[currentSegIndex + 1]
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#081020] text-[#F8FAFC]">
      <TopBar
        activePage={activePage}
        onSelectPage={handleSelectPage}
        onOpenPrintCenter={() => handleSelectPage('print_center')}
      />

      <div className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
        <ProgramSidebar activePage={activePage} onSelectPage={handleSelectPage} />

        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* الفقرة 1: 08:30 - 09:00 الاستقبال وتوزيع الفرق وبطاقات التعريف */}
          {activePage === 'seg-1' && (
            <SegmentReceptionPage
              teams={teams}
              onUpdateTeam={handleUpdateTeam}
              onAddTeam={handleAddTeam}
              onRemoveTeam={handleRemoveTeam}
              onQuickAdjustBonus={handleAwardBonus}
              soundMuted={soundMuted}
              onToggleMute={handleToggleMute}
              onOpenPrintScoring={() => {
                setPrintTab('scoring_sheet');
                setActivePage('print_center');
              }}
            />
          )}

          {/* الفقرة 2: 09:00 - 09:20 الافتتاح الرسمي وكلمة اليوم العالمي للغة العربية */}
          {activePage === 'seg-2' && <SegmentOpeningPage />}

          {/* الفقرة 3: 09:20 - 10:35 الجولة الإقصائية الأولى (المسابقات 1-5) */}
          {activePage === 'seg-3' && (
            <div className="space-y-6">
              <SegmentShellHeader index={2} />
              <CompetitionsExplorer
                embedded
                competitionNumbers={[1, 2, 3, 4, 5]}
                stageHeading="مسابقات الجولة الإقصائية الأولى (1 – 5)"
                selectedCompetitionId={selectedCompetitionId}
                onSelectCompetition={setSelectedCompetitionId}
                teams={teams}
                onAwardPoints={handleAwardRoundPoints}
                onQuickAdjustBonus={handleAwardBonus}
                soundMuted={soundMuted}
                onToggleMute={handleToggleMute}
              />
            </div>
          )}

          {/* الفقرة 4: 10:35 - 10:55 استراحة ثقافية ومعرض الخط العربي والمخطوطات */}
          {activePage === 'seg-4' && <SegmentCulturalBreakPage teams={teams} />}

          {/* الفقرة 5: 10:55 - 12:00 الجولة نصف النهائية (المسابقات 6-10 والألغاز) */}
          {activePage === 'seg-5' && (
            <div className="space-y-6">
              <SegmentShellHeader index={4} />
              <CompetitionsExplorer
                embedded
                competitionNumbers={[6, 7, 8, 9, 10]}
                stageHeading="مسابقات الجولة نصف النهائية (6 – 10)"
                selectedCompetitionId={selectedCompetitionId}
                onSelectCompetition={setSelectedCompetitionId}
                teams={teams}
                onAwardPoints={handleAwardRoundPoints}
                onQuickAdjustBonus={handleAwardBonus}
                soundMuted={soundMuted}
                onToggleMute={handleToggleMute}
              />
            </div>
          )}

          {/* الفقرة 6: 12:00 - 12:45 المنافسات الجماعية الكبرى على الخشبة (الجولة النهائية) */}
          {activePage === 'seg-6' && (
            <div className="space-y-6">
              <SegmentShellHeader index={5} />

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#263B61] bg-[#0B1528] p-2">
                <button
                  type="button"
                  onClick={() => setSeg6Tab('team_games')}
                  className={`flex-1 min-w-[180px] rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    seg6Tab === 'team_games'
                      ? 'bg-[#E5B84B] text-[#081020]'
                      : 'text-[#CBD5E1] hover:bg-[#162747]'
                  }`}
                >
                  الألعاب الجماعية التفاعلية (8 فقرات)
                </button>
                <button
                  type="button"
                  onClick={() => setSeg6Tab('festival_cards')}
                  className={`flex-1 min-w-[180px] rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    seg6Tab === 'festival_cards'
                      ? 'bg-[#E5B84B] text-[#081020]'
                      : 'text-[#CBD5E1] hover:bg-[#162747]'
                  }`}
                >
                  بطاقات المهرجان والجولة النهائية الكبرى (50 تحدياً)
                </button>
              </div>

              {seg6Tab === 'team_games' ? (
                <TeamGamesArena
                  teams={teams}
                  onAwardBonus={handleAwardBonus}
                  soundMuted={soundMuted}
                  onToggleMute={handleToggleMute}
                />
              ) : (
                <FestivalCardsArena
                  teams={teams}
                  onAwardBonus={handleAwardBonus}
                  onOpenPrintFestivalCards={handleOpenPrintFestivalCards}
                  soundMuted={soundMuted}
                  onToggleMute={handleToggleMute}
                />
              )}
            </div>
          )}

          {/* الفقرة 7: 12:45 - 13:15 فقرة التتويج وتوزيع الشهادات والكلمة الختامية */}
          {activePage === 'seg-7' && (
            <div className="space-y-6">
              <SegmentShellHeader index={6} />
              <TournamentAndScoreboard
                teams={teams}
                bracket={bracket}
                onUpdateTeam={handleUpdateTeam}
                onAddTeam={handleAddTeam}
                onRemoveTeam={handleRemoveTeam}
                onUpdateRoundScore={handleUpdateRoundScore}
                onUpdateBonus={handleAwardBonus}
                onUpdateMatch={handleUpdateMatch}
                onResetAll={handleResetAll}
                onOpenCertificateForTeam={handleOpenCertificateForTeam}
              />
            </div>
          )}

          {/* مركز الطباعة والشهادات */}
          {activePage === 'print_center' && (
            <PrintAndCertificates
              key={printTab}
              teams={teams}
              initialTab={printTab}
              certificateDraft={certificateDraft}
              onUpdateCertificate={(patch) =>
                setCertificateDraft((prev) => ({ ...prev, ...patch }))
              }
            />
          )}

          {/* Segment Previous / Next Pager */}
          {currentSegIndex >= 0 && (
            <SegmentPager
              prevLabel={prevSegId ? GENERAL_SCHEDULE[currentSegIndex - 1].segment : undefined}
              nextLabel={nextSegId ? GENERAL_SCHEDULE[currentSegIndex + 1].segment : undefined}
              onPrev={prevSegId ? () => handleSelectPage(prevSegId) : undefined}
              onNext={nextSegId ? () => handleSelectPage(nextSegId) : undefined}
            />
          )}
        </main>
      </div>

      <footer className="no-print border-t border-[#1E3256] bg-[#0B1528] mt-10">
        <div className="mx-auto max-w-[1440px] px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#94A3B8]">
          <p className="font-serif text-base font-bold text-[#E5B84B]">
            ديوان الضاد — برنامج المسابقات الثقافية واللغوية لليوم العالمي للغة العربية (18 دجنبر)
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectPage('seg-1')}
              className="hover:text-[#FFFFFF] cursor-pointer"
            >
              الاستقبال والفرق
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('seg-3')}
              className="hover:text-[#FFFFFF] cursor-pointer"
            >
              الجولة الأولى (1–5)
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('seg-5')}
              className="hover:text-[#FFFFFF] cursor-pointer"
            >
              نصف النهائي (6–10)
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('seg-6')}
              className="hover:text-[#FFFFFF] cursor-pointer"
            >
              المنافسات النهائية
            </button>
            <button
              type="button"
              onClick={() => {
                setPrintTab('certificate');
                handleSelectPage('print_center');
              }}
              className="hover:text-[#FFFFFF] cursor-pointer"
            >
              الشهادات والطباعة
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
