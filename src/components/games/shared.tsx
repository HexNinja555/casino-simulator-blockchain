import React, { useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { Pill, Panel } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { Minus, Plus, ShieldCheck, Copy, Volume2, VolumeX } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export const StakeInput: React.FC<{
  value: number; onChange: (v: number) => void; max?: number; disabled?: boolean; label?: string;
}> = ({ value, onChange, max = 100000, disabled, label = 'Bet amount' }) => {
  const { credits, bonus } = useCasino();
  const cap = Math.min(max, credits + bonus);
  const set = (v: number) => onChange(Math.max(1, Math.min(cap, Math.round(v))));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor="stake" className="text-xs font-medium text-slate-400">{label}</label>
        <span className="num text-[11px] text-slate-500">Max {fmtCredits(cap)}</span>
      </div>
      <div className="flex items-stretch gap-1">
        <input
          id="stake" type="number" min={1} value={value} disabled={disabled}
          onChange={(e) => set(Number(e.target.value))}
          className="num w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm font-semibold text-white outline-none focus:border-[#8b5cf6] disabled:opacity-50"
        />
        <button onClick={() => set(value / 2)} disabled={disabled} className="rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50">½</button>
        <button onClick={() => set(value * 2)} disabled={disabled} className="rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50">2×</button>
        <button onClick={() => set(cap)} disabled={disabled} className="rounded-xl border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50">Max</button>
      </div>
    </div>
  );
};

export const Stepper: React.FC<{ value: number; onChange: (v: number) => void; min: number; max: number; label: string; disabled?: boolean }> = ({ value, onChange, min, max, label, disabled }) => (
  <div>
    <p className="mb-1.5 text-xs font-medium text-slate-400">{label}</p>
    <div className="flex items-center gap-2">
      <button onClick={() => onChange(Math.max(min, value - 1))} disabled={disabled} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:bg-white/5 disabled:opacity-40" aria-label={`Decrease ${label}`}>
        <Minus className="h-4 w-4" />
      </button>
      <span className="num flex-1 rounded-lg border border-white/10 bg-black/40 py-2 text-center text-sm font-bold text-white">{value}</span>
      <button onClick={() => onChange(Math.min(max, value + 1))} disabled={disabled} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:bg-white/5 disabled:opacity-40" aria-label={`Increase ${label}`}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  </div>
);

export const FairnessStrip: React.FC<{ serverSeedHash: string; nonce: number; source: 'server' | 'local' | null }> = ({ serverSeedHash, nonce, source }) => {
  const { clientSeed } = useCasino();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2 text-[11px] text-slate-500">
      <ShieldCheck className="h-3.5 w-3.5 text-[#32d583]" />
      <span>Server seed hash</span>
      <button
        onClick={() => { navigator.clipboard?.writeText(serverSeedHash); toast.success('Commitment copied'); }}
        className="num truncate text-slate-300 hover:text-white"
        style={{ maxWidth: 180 }}
      >
        {serverSeedHash ? serverSeedHash.slice(0, 18) + '…' : 'pending'}
        <Copy className="ml-1 inline h-3 w-3" />
      </button>
      <span className="num">client: {clientSeed.slice(0, 12)}</span>
      <span className="num">nonce: {nonce}</span>
      <Pill tone={source === 'server' ? 'green' : 'amber'}>{source === 'server' ? 'Server settled' : source === 'local' ? 'Offline fallback' : 'Idle'}</Pill>
    </div>
  );
};

export const ResultBanner: React.FC<{ status: 'idle' | 'win' | 'loss'; text: string }> = ({ status, text }) => {
  if (status === 'idle') return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'animate-pop rounded-xl border px-4 py-3 text-center text-sm font-semibold',
        status === 'win' ? 'border-[#32d583]/40 bg-[#32d583]/10 text-[#32d583]' : 'border-[#f97066]/40 bg-[#f97066]/10 text-[#f97066]',
      )}
    >
      {status === 'win' ? '▲ ' : '▼ '}{text}
    </div>
  );
};

export const GameLayout: React.FC<{
  title: string;
  subtitle: string;
  controls: React.ReactNode;
  children: React.ReactNode;
  history?: React.ReactNode;
  stats?: React.ReactNode;
}> = ({ title, subtitle, controls, children, history, stats }) => {
  const [sound, setSound] = useState(false);
  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Panel className="order-2 h-fit p-4 lg:order-1">
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-sm font-semibold text-white">Bet controls</p>
          <button onClick={() => setSound((s) => !s)} aria-label={sound ? 'Mute sound effects' : 'Enable sound effects'} className="text-slate-500 hover:text-white">
            {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
        <div className="space-y-3">{controls}</div>
        {stats && <div className="mt-4 border-t border-white/[0.06] pt-4">{stats}</div>}
      </Panel>
      <div className="order-1 space-y-4 lg:order-2">
        <Panel className="overflow-hidden p-4 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-xl font-bold text-white">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
          {children}
        </Panel>
        {history}
      </div>
    </div>
  );
};

export const HistoryStrip: React.FC<{ items: { label: string; win: boolean }[] }> = ({ items }) => (
  <div className="flex flex-wrap gap-1.5">
    {items.length === 0 && <p className="text-xs text-slate-600">No rounds yet — your results will appear here.</p>}
    {items.slice(0, 18).map((h, i) => (
      <span key={i} className={cn('num rounded-lg px-2 py-1 text-[11px] font-semibold',
        h.win ? 'bg-[#32d583]/15 text-[#32d583]' : 'bg-white/[0.05] text-slate-400')}>
        {h.label}
      </span>
    ))}
  </div>
);
