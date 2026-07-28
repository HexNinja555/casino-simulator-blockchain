import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { tournaments, leaderboardSeed } from '@/data/content';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, EmptyState } from '@/components/common/Ui';
import { countdown } from '@/lib/format';
import { Trophy, Clock, Users, Check } from 'lucide-react';
import { toast } from 'sonner';

export const TournamentsPage: React.FC = () => {
  const { slug } = useParams();
  const { joinedTournaments, joinTournament, addCredits, prefs, rounds } = useCasino();
  const single = slug ? tournaments.find((t) => t.slug === slug) : null;

  if (slug && !single) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Tournament not found" body="This event is not on the simulator schedule."
          action={<Link to="/tournaments"><PrimaryButton>All tournaments</PrimaryButton></Link>} />
      </div>
    );
  }

  if (single) {
    const joined = joinedTournaments.includes(single.id);
    const standings = [
      ...leaderboardSeed.slice(0, 9).map((r, i) => ({ alias: r.alias, score: 24000 - i * 1800, me: false })),
      { alias: `${prefs.alias} (you)`, score: rounds.reduce((a, r) => a + r.payout, 0), me: true },
    ].sort((a, b) => b.score - a.score);

    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link to="/tournaments" className="text-xs text-slate-500 hover:text-white">← All tournaments</Link>
        <Panel className="relative mt-4 overflow-hidden">
          <img src={single.image} alt="" className="h-56 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-[#0d1018]/60 to-transparent" />
          <div className="absolute bottom-0 p-6">
            <Pill tone="amber"><Clock className="h-3 w-3" /> {countdown(single.endsInHours)} remaining</Pill>
            <h1 className="mt-2 font-display text-3xl font-bold text-white">{single.name}</h1>
            <p className="text-sm text-slate-300">{single.game} · <span className="num">{single.entrants.toLocaleString()}</span> entrants</p>
          </div>
        </Panel>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px]">
          <Panel className="p-5">
            <h2 className="font-display text-lg font-bold text-white">Standings</h2>
            <table className="mt-3 w-full text-left text-sm">
              <thead className="text-xs text-slate-500"><tr><th className="pb-2">Rank</th><th>Alias</th><th>Score</th></tr></thead>
              <tbody className="divide-y divide-white/[0.05]">
                {standings.map((s, i) => (
                  <tr key={s.alias} className={s.me ? 'bg-[#8b5cf6]/10' : ''}>
                    <td className="num py-2 text-slate-400">#{i + 1}</td>
                    <td className="py-2 text-white">{s.alias}</td>
                    <td className="num py-2 text-[#14f1d9]">{s.score.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <div className="space-y-4">
            <Panel className="p-5">
              <p className="text-xs uppercase tracking-wider text-slate-500">Prize pool</p>
              <p className="num mt-1 text-2xl font-bold text-[#14f1d9]">{single.prizePool.toLocaleString()}</p>
              <p className="text-xs text-slate-500">simulated credits</p>
              <PrimaryButton className="mt-4 w-full" disabled={joined} onClick={() => joinTournament(single.id)}>
                {joined ? <><Check className="h-4 w-4" /> Entered</> : 'Join tournament'}
              </PrimaryButton>
              {joined && (
                <GhostButton className="mt-2 w-full" onClick={() => { addCredits(1000, 'TOURNAMENT_REWARD', `${single.name} participation reward`); toast.success('Participation reward claimed', { description: '1,000 credits added.' }); }}>
                  Claim participation reward
                </GhostButton>
              )}
            </Panel>
            <Panel className="p-5">
              <p className="text-sm font-semibold text-white">Scoring</p>
              <p className="mt-1 text-xs text-slate-400">{single.scoring}</p>
              <p className="mt-4 text-sm font-semibold text-white">Rules</p>
              <ul className="mt-1 space-y-1.5 text-xs text-slate-400">
                {single.rules.map((r) => <li key={r} className="flex gap-2"><span className="text-[#8b5cf6]">•</span> {r}</li>)}
              </ul>
            </Panel>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Compete" title="Tournaments"
        subtitle="Five scheduled events with simulated prize credits. Entry is always free in the simulator." />
      <div className="grid gap-4 md:grid-cols-2">
        {tournaments.map((t) => {
          const joined = joinedTournaments.includes(t.id);
          return (
            <Panel key={t.id} className="overflow-hidden">
              <div className="relative h-40">
                <img src={t.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] to-transparent" />
                <Pill tone="amber" className="absolute right-3 top-3"><Clock className="h-3 w-3" /> {countdown(t.endsInHours)}</Pill>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-white">{t.name}</h3>
                <p className="text-xs text-slate-500">{t.game}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <Pill tone="teal"><Trophy className="h-3 w-3" /> {t.prizePool.toLocaleString()} credits</Pill>
                  <Pill><Users className="h-3 w-3" /> {t.entrants.toLocaleString()}</Pill>
                </div>
                <p className="mt-3 text-xs text-slate-400">{t.scoring}</p>
                <div className="mt-4 flex gap-2">
                  <PrimaryButton disabled={joined} onClick={() => joinTournament(t.id)}>{joined ? 'Entered' : 'Join'}</PrimaryButton>
                  <Link to={`/tournaments/${t.slug}`}><GhostButton>Standings</GhostButton></Link>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};

export default TournamentsPage;
