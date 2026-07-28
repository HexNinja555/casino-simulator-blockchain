import React, { useMemo, useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { leaderboardSeed } from '@/data/content';
import { Panel, Pill, SectionHeading, GhostButton } from '@/components/common/Ui';
import { cn } from '@/lib/utils';
import { Trophy, EyeOff } from 'lucide-react';

const boards = [
  { key: 'daily', label: 'Daily wins' },
  { key: 'weekly', label: 'Weekly score' },
  { key: 'roulette', label: 'Roulette' },
  { key: 'blackjack', label: 'Blackjack' },
  { key: 'crash', label: 'Crash' },
  { key: 'mines', label: 'Mines' },
  { key: 'missions', label: 'Missions' },
  { key: 'xp', label: 'VIP XP' },
];

export const LeaderboardsPage: React.FC = () => {
  const { prefs, setPrefs, rounds, vipXp, tier } = useCasino();
  const [board, setBoard] = useState('daily');

  const myScore = useMemo(() => {
    const won = rounds.reduce((a, r) => a + r.payout, 0);
    return board === 'xp' ? vipXp : board === 'missions' ? rounds.length * 40 : Math.round(won);
  }, [rounds, board, vipXp]);

  const rows = useMemo(() => {
    const factor = { daily: 1, weekly: 2.4, roulette: 0.6, blackjack: 0.55, crash: 1.4, mines: 0.7, missions: 0.3, xp: 0.9 }[board] || 1;
    const list = leaderboardSeed.map((r) => ({ ...r, score: Math.round(r.score * factor) }));
    const me = {
      rank: 0,
      alias: prefs.hideAddress ? prefs.alias : `${prefs.alias} (you)`,
      score: myScore,
      rounds: rounds.length,
      tier: tier.name,
      favouriteGame: rounds[0]?.game || '—',
      isMe: true,
    };
    const merged = [...list, me].sort((a, b) => b.score - a.score).map((r, i) => ({ ...r, rank: i + 1 }));
    return merged.slice(0, 50);
  }, [board, myScore, prefs, rounds, tier]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Compete" title="Leaderboards"
        subtitle="Seeded simulator aliases plus your own live score. Wallet addresses are never displayed." />

      <div className="mb-4 flex flex-wrap gap-2">
        {boards.map((b) => (
          <button key={b.key} onClick={() => setBoard(b.key)}
            className={cn('rounded-xl border px-4 py-2 text-sm font-medium transition',
              board === b.key ? 'border-[#8b5cf6] bg-[#8b5cf6]/20 text-white' : 'border-white/10 text-slate-400 hover:text-white')}>
            {b.label}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <GhostButton className="py-2 text-xs" onClick={() => setPrefs({ hideAddress: !prefs.hideAddress })}>
          <EyeOff className="h-3.5 w-3.5" /> {prefs.hideAddress ? 'Anonymous mode on' : 'Anonymous mode off'}
        </GhostButton>
        <Pill tone="teal">Display aliases only</Pill>
      </div>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.06] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Score</th>
                <th className="hidden px-4 py-3 sm:table-cell">Rounds</th>
                <th className="hidden px-4 py-3 md:table-cell">Tier</th>
                <th className="hidden px-4 py-3 lg:table-cell">Most played</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {rows.map((r) => (
                <tr key={`${r.alias}-${r.rank}`} className={cn('transition hover:bg-white/[0.03]', (r as { isMe?: boolean }).isMe && 'bg-[#8b5cf6]/10')}>
                  <td className="px-4 py-3">
                    <span className={cn('num font-bold', r.rank === 1 ? 'text-[#fdb022]' : r.rank <= 3 ? 'text-[#c4b5fd]' : 'text-slate-400')}>
                      {r.rank <= 3 ? <Trophy className="mr-1 inline h-3.5 w-3.5" /> : null}#{r.rank}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{r.alias}</td>
                  <td className="num px-4 py-3 text-[#14f1d9]">{r.score.toLocaleString()}</td>
                  <td className="num hidden px-4 py-3 text-slate-400 sm:table-cell">{r.rounds}</td>
                  <td className="hidden px-4 py-3 md:table-cell"><Pill>{r.tier}</Pill></td>
                  <td className="hidden px-4 py-3 text-slate-400 lg:table-cell">{r.favouriteGame}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <p className="mt-4 text-xs text-slate-600">
        Scores refresh as you settle rounds. Seeded competitors are fictional and exist to demonstrate ranking behaviour.
      </p>
    </div>
  );
};

export default LeaderboardsPage;
