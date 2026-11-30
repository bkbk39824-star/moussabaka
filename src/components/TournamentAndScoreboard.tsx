import React, { useMemo, useState } from 'react';
import { Award, Minus, Plus, RotateCcw, Trash2, UserPlus, Volume2 } from 'lucide-react';
import { ALL_COMPETITIONS } from '../data/allCompetitions';
import { CLOSING_SPEECH, CROWNING_CEREMONY } from '../data/programAndIntro';
import { Team, TournamentMatch } from '../types/competition';
import { playFanfareSound, playPointAwardSound, speakArabicText, stopArabicSpeech } from '../utils/soundEngine';

interface TournamentAndScoreboardProps {
  teams: Team[];
  bracket: TournamentMatch[];
  onUpdateTeam: (teamId: string, patch: Partial<Team>) => void;
  onAddTeam: (name: string, captain: string, motto: string) => void;
  onRemoveTeam: (teamId: string) => void;
  onUpdateRoundScore: (teamId: string, domain: string, value: number) => void;
  onUpdateBonus: (teamId: string, delta: number) => void;
  onUpdateMatch: (matchId: string, patch: Partial<TournamentMatch>) => void;
  onResetAll: () => void;
  onOpenCertificateForTeam: (teamName: string, captain: string, rankLabel: string) => void;
}

export const TournamentAndScoreboard: React.FC<TournamentAndScoreboardProps> = ({
  teams,
  bracket,
  onUpdateTeam,
  onAddTeam,
  onRemoveTeam,
  onUpdateRoundScore,
  onUpdateBonus,
  onUpdateMatch,
  onResetAll,
  onOpenCertificateForTeam
}) => {
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamCaptain, setNewTeamCaptain] = useState('');
  const [newTeamMotto, setNewTeamMotto] = useState('');

  const rankedTeams = useMemo(() => {
    return [...teams]
      .map((team) => {
        const roundsSum = Object.values(team.scoresByRound).reduce((a, b) => a + b, 0);
        const total = roundsSum + team.bonusPoints;
        return { ...team, roundsSum, total };
      })
      .sort((a, b) => b.total - a.total);
  }, [teams]);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    onAddTeam(
      newTeamName.trim(),
      newTeamCaptain.trim() || 'قائد الفريق',
      newTeamMotto.trim() || 'بالفصحى نبدع ونرتقي'
    );
    setNewTeamName('');
    setNewTeamCaptain('');
    setNewTeamMotto('');
  };

  const getTeamName = (id: string) => teams.find((t) => t.id === id)?.name ?? 'غير محدد';

  const stages: TournamentMatch['stage'][] = ['ربع النهائي', 'نصف النهائي', 'النهائي'];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E3256] pb-6">
        <div>
          <p className="text-xs font-medium text-[#E5B84B]">التنظيم والتحكيم المباشر</p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
            لوحة الترتيب العام، شبكة التنقيط، والجولات الإقصائية
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            إدارة مباشرة للفرق المتنافسة، ورصد النقاط عبر المراحل، وتتويج بطل اليوم العالمي للغة العربية.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#2C426B] bg-[#101D36] px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:border-[#E5B84B] self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>استعادة البيانات الافتراضية</span>
        </button>
      </div>

      {/* Live Leaderboard */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
            لوحة ترتيب الفرق (النتائج الإجمالية)
          </h2>
          <span className="text-xs text-[#94A3B8]">تُحتسب تلقائياً من شبكة التنقيط والألعاب الجماعية</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#263B61] bg-[#0F1D36]">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-[#1E3256] bg-[#0B1528] text-[#CBD5E1]">
                <th className="py-3.5 px-4 font-semibold">الرتبة</th>
                <th className="py-3.5 px-4 font-semibold">اسم الفريق والشعار</th>
                <th className="py-3.5 px-4 font-semibold">قائد الفريق</th>
                <th className="py-3.5 px-4 font-semibold">نقاط المسابقات</th>
                <th className="py-3.5 px-4 font-semibold">الألعاب الجماعية</th>
                <th className="py-3.5 px-4 font-semibold">المجموع العام</th>
                <th className="py-3.5 px-4 font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3256]">
              {rankedTeams.map((team, idx) => (
                <tr key={team.id} className="hover:bg-[#162747]/50">
                  <td className="py-3.5 px-4 font-mono text-base font-bold text-[#E5B84B] tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4">
                    <input
                      type="text"
                      value={team.name}
                      onChange={(e) => onUpdateTeam(team.id, { name: e.target.value })}
                      aria-label={`اسم الفريق ${idx + 1}`}
                      className="w-full max-w-[180px] rounded border border-transparent bg-transparent px-1.5 py-0.5 font-serif text-lg font-bold text-[#FFFFFF] hover:border-[#2C426B] focus:border-[#E5B84B] focus:bg-[#081020] focus:outline-none"
                    />
                    <p className="px-1.5 text-xs text-[#94A3B8]">{team.motto}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <input
                      type="text"
                      value={team.captain}
                      onChange={(e) => onUpdateTeam(team.id, { captain: e.target.value })}
                      aria-label={`قائد فريق ${team.name}`}
                      className="w-full max-w-[150px] rounded border border-transparent bg-transparent px-1.5 py-1 text-sm text-[#CBD5E1] hover:border-[#2C426B] focus:border-[#E5B84B] focus:bg-[#081020] focus:outline-none"
                    />
                  </td>
                  <td className="py-3.5 px-4 font-mono text-sm text-[#CBD5E1] tabular-nums">
                    {team.roundsSum}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="إنقاص نقطة إضافية"
                        onClick={() => onUpdateBonus(team.id, -1)}
                        className="rounded border border-[#2C426B] bg-[#081020] p-1 text-[#CBD5E1] hover:border-[#E5B84B] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono text-sm font-medium text-[#FFFFFF] w-7 text-center tabular-nums">
                        {team.bonusPoints}
                      </span>
                      <button
                        type="button"
                        aria-label="إضافة نقطة إضافية"
                        onClick={() => {
                          playPointAwardSound();
                          onUpdateBonus(team.id, 1);
                        }}
                        className="rounded border border-[#10B981]/50 bg-[#10B981] p-1 text-[#081020] hover:bg-[#34D399] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xl font-bold text-[#34D399] tabular-nums">
                    {team.total}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCertificateForTeam(
                            team.name,
                            team.captain,
                            idx === 0
                              ? 'المركز الأول — بطل درع الضاد'
                              : idx === 1
                              ? 'المركز الثاني — الوصيف'
                              : idx === 2
                              ? 'المركز الثالث'
                              : 'مشاركة متميزة'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#E5B84B]/50 px-2.5 py-1 text-xs font-medium text-[#E5B84B] hover:bg-[#E5B84B]/10 cursor-pointer whitespace-nowrap"
                      >
                        <Award className="h-3.5 w-3.5" />
                        <span>إصدار شهادة</span>
                      </button>
                      {teams.length > 2 && (
                        <button
                          type="button"
                          aria-label={`حذف فريق ${team.name}`}
                          onClick={() => onRemoveTeam(team.id)}
                          className="rounded p-1.5 text-[#94A3B8] hover:text-[#F87171] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Team Form */}
        <form
          onSubmit={handleCreateTeam}
          className="rounded-xl border border-[#263B61] bg-[#0B1528] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label htmlFor="new-team-name" className="block text-xs font-medium text-[#CBD5E1] mb-1">
              اسم الفريق الجديد
            </label>
            <input
              id="new-team-name"
              type="text"
              placeholder="مثال: حماة القلم"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              className="w-full rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-sm text-[#FFFFFF] placeholder:text-[#64748B] focus:border-[#E5B84B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="new-team-captain" className="block text-xs font-medium text-[#CBD5E1] mb-1">
              اسم قائد الفريق
            </label>
            <input
              id="new-team-captain"
              type="text"
              placeholder="اسم التلميذ القائد"
              value={newTeamCaptain}
              onChange={(e) => setNewTeamCaptain(e.target.value)}
              className="w-full rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-sm text-[#FFFFFF] placeholder:text-[#64748B] focus:border-[#E5B84B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="new-team-motto" className="block text-xs font-medium text-[#CBD5E1] mb-1">
              شعار الفريق
            </label>
            <input
              id="new-team-motto"
              type="text"
              placeholder="عبارة تحفيزية قصيرة"
              value={newTeamMotto}
              onChange={(e) => setNewTeamMotto(e.target.value)}
              className="w-full rounded-md border border-[#2C426B] bg-[#101D36] px-3 py-2 text-sm text-[#FFFFFF] placeholder:text-[#64748B] focus:border-[#E5B84B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#E5B84B] px-4 py-2 text-sm font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>إضافة فريق</span>
          </button>
        </form>
      </section>

      {/* Detailed Scoring Grid Matrix */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
            شبكة التنقيط التفصيلية عبر المسابقات العشر
          </h2>
          <p className="text-xs text-[#94A3B8]">
            يمكن تعديل نقطة أي فريق في أي مجال مباشرةً، ويتم التحديث تلقائياً في الترتيب العام.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#263B61] bg-[#0F1D36]">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[#1E3256] bg-[#0B1528] text-[#CBD5E1]">
                <th className="py-3 px-3 font-semibold whitespace-nowrap">الفريق</th>
                {ALL_COMPETITIONS.map((c) => (
                  <th key={c.id} className="py-3 px-2 font-semibold text-center whitespace-nowrap">
                    {c.domain}
                  </th>
                ))}
                <th className="py-3 px-3 font-semibold text-center whitespace-nowrap">إضافي</th>
                <th className="py-3 px-3 font-semibold text-center whitespace-nowrap">المجموع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3256]">
              {rankedTeams.map((team) => (
                <tr key={team.id} className="hover:bg-[#162747]/40">
                  <td className="py-2.5 px-3 font-semibold text-[#FFFFFF] whitespace-nowrap">
                    {team.name}
                  </td>
                  {ALL_COMPETITIONS.map((c) => {
                    const val = team.scoresByRound[c.domain] ?? 0;
                    return (
                      <td key={c.id} className="py-2 px-1.5 text-center">
                        <input
                          type="number"
                          min={0}
                          max={35}
                          value={val}
                          aria-label={`نقاط ${team.name} في ${c.domain}`}
                          onChange={(e) =>
                            onUpdateRoundScore(
                              team.id,
                              c.domain,
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-12 rounded border border-[#2C426B] bg-[#081020] py-1 text-center font-mono text-xs text-[#FFFFFF] tabular-nums focus:border-[#E5B84B] focus:outline-none"
                        />
                      </td>
                    );
                  })}
                  <td className="py-2.5 px-3 text-center font-mono text-[#E5B84B] tabular-nums">
                    {team.bonusPoints}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#34D399] tabular-nums">
                    {team.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Knockout & Final Rounds Bracket */}
      <section className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#FFFFFF]">
            سجل الجولات الإقصائية والمباراة النهائية
          </h2>
          <p className="text-xs text-[#94A3B8]">
            تنظيم المواجهات الثنائية من ربع النهائي إلى النهائي الكبير على درع الضاد.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {stages.map((stage) => {
            const stageMatches = bracket.filter((m) => m.stage === stage);
            return (
              <div
                key={stage}
                className="rounded-xl border border-[#263B61] bg-[#0F1D36] p-5 space-y-4"
              >
                <h3 className="font-serif text-xl font-bold text-[#E5B84B] border-b border-[#1E3256] pb-2">
                  {stage}
                </h3>
                <div className="space-y-4">
                  {stageMatches.map((match) => (
                    <div
                      key={match.id}
                      className="rounded-lg border border-[#1E3256] bg-[#0B1528] p-4 space-y-3"
                    >
                      <p className="text-xs font-medium text-[#94A3B8]">{match.label}</p>

                      {/* Team A */}
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={match.teamAId}
                          aria-label="الفريق الأول في المواجهة"
                          onChange={(e) => onUpdateMatch(match.id, { teamAId: e.target.value })}
                          className="flex-1 rounded border border-[#2C426B] bg-[#101D36] px-2 py-1 text-xs font-semibold text-[#FFFFFF]"
                        >
                          {teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={0}
                          value={match.scoreA}
                          aria-label="نتيجة الفريق الأول"
                          onChange={(e) =>
                            onUpdateMatch(match.id, {
                              scoreA: Math.max(0, Number(e.target.value) || 0)
                            })
                          }
                          className="w-14 rounded border border-[#2C426B] bg-[#101D36] py-1 text-center font-mono text-xs text-[#FFFFFF] tabular-nums"
                        />
                      </div>

                      {/* Team B */}
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={match.teamBId}
                          aria-label="الفريق الثاني في المواجهة"
                          onChange={(e) => onUpdateMatch(match.id, { teamBId: e.target.value })}
                          className="flex-1 rounded border border-[#2C426B] bg-[#101D36] px-2 py-1 text-xs font-semibold text-[#FFFFFF]"
                        >
                          {teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={0}
                          value={match.scoreB}
                          aria-label="نتيجة الفريق الثاني"
                          onChange={(e) =>
                            onUpdateMatch(match.id, {
                              scoreB: Math.max(0, Number(e.target.value) || 0)
                            })
                          }
                          className="w-14 rounded border border-[#2C426B] bg-[#101D36] py-1 text-center font-mono text-xs text-[#FFFFFF] tabular-nums"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#1E3256] text-xs">
                        <span className="text-[#94A3B8]">المتأهل / الفائز:</span>
                        <select
                          value={match.winnerId ?? ''}
                          aria-label="الفريق الفائز بالمواجهة"
                          onChange={(e) =>
                            onUpdateMatch(match.id, {
                              winnerId: e.target.value || null
                            })
                          }
                          className="rounded border border-[#2C426B] bg-[#101D36] px-2 py-1 text-xs font-semibold text-[#34D399]"
                        >
                          <option value="">قيد التحديد</option>
                          <option value={match.teamAId}>{getTeamName(match.teamAId)}</option>
                          <option value={match.teamBId}>{getTeamName(match.teamBId)}</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Crowning Ceremony & Motivational Closing Speech */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#1E3256] pt-10">
        <div className="lg:col-span-6 rounded-xl border border-[#E5B84B]/40 bg-[#0F1D36] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#E5B84B]">مراسم الختام</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#FFFFFF]">
                {CROWNING_CEREMONY.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playFanfareSound();
                if (rankedTeams[0]) {
                  speakArabicText(
                    `يتوّج بالمركز الأول ودرع الضاد فريق ${rankedTeams[0].name} بمجموع ${rankedTeams[0].total} نقطة. ${CROWNING_CEREMONY.proclamation}`
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#E5B84B] px-3.5 py-1.5 text-xs font-bold text-[#081020] hover:bg-[#F3CA63] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>لحن وإعلان التتويج</span>
            </button>
          </div>

          {rankedTeams.length >= 3 && (
            <div className="grid grid-cols-3 gap-3 border-y border-[#1E3256] py-4 text-center">
              <div className="rounded-lg bg-[#0B1528] p-3">
                <p className="text-xs text-[#94A3B8]">المركز الثاني</p>
                <p className="mt-1 font-serif text-base font-bold text-[#FFFFFF]">
                  {rankedTeams[1].name}
                </p>
                <p className="font-mono text-xs text-[#CBD5E1] tabular-nums">
                  {rankedTeams[1].total} نقطة
                </p>
              </div>
              <div className="rounded-lg border border-[#E5B84B] bg-[#162747] p-3">
                <p className="text-xs font-semibold text-[#E5B84B]">البطل — المركز الأول</p>
                <p className="mt-1 font-serif text-lg font-bold text-[#FFFFFF]">
                  {rankedTeams[0].name}
                </p>
                <p className="font-mono text-xs font-bold text-[#34D399] tabular-nums">
                  {rankedTeams[0].total} نقطة
                </p>
              </div>
              <div className="rounded-lg bg-[#0B1528] p-3">
                <p className="text-xs text-[#94A3B8]">المركز الثالث</p>
                <p className="mt-1 font-serif text-base font-bold text-[#FFFFFF]">
                  {rankedTeams[2].name}
                </p>
                <p className="font-mono text-xs text-[#CBD5E1] tabular-nums">
                  {rankedTeams[2].total} نقطة
                </p>
              </div>
            </div>
          )}

          <ol className="space-y-2.5 text-sm text-[#CBD5E1] list-decimal list-inside leading-relaxed">
            {CROWNING_CEREMONY.protocolSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>

          <p className="rounded-lg bg-[#0B1528] border border-[#1E3256] p-4 font-serif text-base italic text-[#E5B84B] leading-relaxed">
            {CROWNING_CEREMONY.proclamation}
          </p>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[#263B61] bg-[#0F1D36] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#E5B84B]">القسم العاشر · الختام</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#FFFFFF]">
                {CLOSING_SPEECH.title}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakArabicText(CLOSING_SPEECH.body.join(' '))}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5B84B]/50 bg-[#0B1528] px-3 py-1.5 text-xs font-medium text-[#E5B84B] hover:bg-[#162747] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>قراءة الكلمة صوتياً</span>
              </button>
              <button
                type="button"
                onClick={stopArabicSpeech}
                className="rounded-md border border-[#2C426B] px-2.5 py-1.5 text-xs text-[#94A3B8] hover:text-[#FFFFFF] cursor-pointer"
              >
                إيقاف
              </button>
            </div>
          </div>

          <div className="space-y-4 text-[15px] leading-[1.9] text-[#CBD5E1]">
            {CLOSING_SPEECH.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
