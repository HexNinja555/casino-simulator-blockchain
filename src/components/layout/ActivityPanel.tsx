import React, { useEffect, useState } from 'react';
import { Pill } from '@/components/common/Ui';
import { useUi } from '@/contexts/UiContext';
import { playableGames } from '@/data/games';
import { fmtCredits } from '@/lib/format';
import { Activity, X, Radio } from 'lucide-react';

const aliases = ['NeonDrifter', 'SolStacker', 'VaultRunner', 'QuantumFox', 'ChipWizard', 'LunarByte', 'CrashCadet', 'MinesMaven', 'OrbitOwl', 'PlinkoPilot', 'ByteBaron', 'EchoEdge'];

interface Feed {
  id: number;
  alias: string;
  game: string;
  multiplier: number;
  payout: number;
  kind: 'win' | 'vip' | 'mission';
}

let counter = 0;
const makeEvent = (): Feed => {
  const kindRoll = Math.random();
  const game = playableGames[Math.floor(Math.random() * playableGames.length)].title;
  const multiplier = Math.round((1 + Math.random() * 48) * 100) / 100;
  return {
    id: counter++,
    alias: aliases[Math.floor(Math.random() * aliases.length)],
    game,
    multiplier,
    payout: Math.round(multiplier * (50 + Math.random() * 900)),
    kind: kindRoll > 0.88 ? 'vip' : kindRoll > 0.78 ? 'mission' : 'win',
  };
};

export const ActivityPanel: React.FC = () => {
  const { activityOpen, toggleActivity } = useUi();
  const [feed, setFeed] = useState<Feed[]>(() => Array.from({ length: 9 }, makeEvent));

  useEffect(() => {
    if (!activityOpen) return;
    const t = setInterval(() => setFeed((f) => [makeEvent(), ...f].slice(0, 14)), 3600);
    return () => clearInterval(t);
  }, [activityOpen]);

  if (!activityOpen) {
    return (
      <button
        onClick={toggleActivity}
        className="fixed right-4 top-24 z-30 hidden items-center gap-2 rounded-xl border border-white/10 bg-[#0d1018] px-3 py-2 text-xs font-medium text-slate-300 shadow-lg transition hover:text-white 2xl:flex"
      >
        <Activity className="h-4 w-4 text-[#14f1d9]" /> Live activity
      </button>
    );
  }

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-l border-white/[0.06] bg-[#080a10]/80 backdrop-blur-xl 2xl:block" aria-label="Live activity">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <p className="flex items-center gap-2 font-display text-sm font-semibold text-white">
          <Radio className="h-4 w-4 animate-pulse text-[#32d583]" /> Live activity
        </p>
        <button onClick={toggleActivity} aria-label="Hide activity panel" className="text-slate-500 transition hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-2 overflow-y-auto p-3" style={{ maxHeight: 'calc(100vh - 8rem)' }}>
        {feed.map((f) => (
          <div key={f.id} className="animate-rise rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white">{f.alias}</span>
              {f.kind === 'win' && <Pill tone={f.multiplier > 10 ? 'amber' : 'green'}>{f.multiplier.toFixed(2)}x</Pill>}
              {f.kind === 'vip' && <Pill tone="violet">VIP up</Pill>}
              {f.kind === 'mission' && <Pill tone="teal">Mission</Pill>}
            </div>
            <p className="mt-1 truncate text-[11px] text-slate-500">{f.game}</p>
            {f.kind === 'win' && (
              <p className="num mt-1 text-xs font-semibold text-[#32d583]">+{fmtCredits(f.payout)} credits</p>
            )}
          </div>
        ))}
      </div>
      <p className="px-4 pb-4 text-[10px] leading-relaxed text-slate-600">
        Simulated activity from fictional aliases. No wallet addresses or personal data are shown.
      </p>
    </aside>
  );
};

export default ActivityPanel;
