import React, { useState } from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, ProgressBar } from '@/components/common/Ui';
import { Switch } from '@/components/ui/switch';
import { fmtCredits, fmtDuration } from '@/lib/format';
import { HeartHandshake, Clock, ShieldOff, Info } from 'lucide-react';
import { toast } from 'sonner';

const breaks = [
  { label: '1 hour', hours: 1 },
  { label: '24 hours', hours: 24 },
  { label: '7 days', hours: 168 },
  { label: '30 days', hours: 720 },
];

export const ResponsiblePlayPage: React.FC = () => {
  const { responsible, setResponsible, spentToday, spentWeek, sessionStart, rounds } = useCasino();
  const [daily, setDaily] = useState(responsible.dailyLimit || 0);
  const [weekly, setWeekly] = useState(responsible.weeklyLimit || 0);
  const [elapsed, setElapsed] = useState(0);

  React.useEffect(() => {
    const t = setInterval(() => setElapsed(Date.now() - sessionStart), 1000);
    return () => clearInterval(t);
  }, [sessionStart]);

  const startBreak = (hours: number) => {
    const until = new Date(Date.now() + hours * 3600000).toISOString();
    setResponsible({ coolOffUntil: until });
    toast.success('Cool-off started', { description: `Simulator games are paused until ${new Date(until).toLocaleString()}.` });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Player protection" title="Responsible play"
        subtitle="Even a play-credit simulator should model good habits. These controls take effect immediately and apply across every game." />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="p-5">
          <Clock className="h-5 w-5 text-[#14f1d9]" />
          <p className="num mt-3 text-2xl font-bold text-white">{fmtDuration(elapsed)}</p>
          <p className="text-xs text-slate-500">Current session length</p>
        </Panel>
        <Panel className="p-5">
          <HeartHandshake className="h-5 w-5 text-[#8b5cf6]" />
          <p className="num mt-3 text-2xl font-bold text-white">{fmtCredits(spentToday)}</p>
          <p className="text-xs text-slate-500">Play credits staked today</p>
          {responsible.dailyLimit > 0 && <ProgressBar className="mt-2" value={spentToday} max={responsible.dailyLimit} tone="from-[#fdb022] to-[#f97066]" />}
        </Panel>
        <Panel className="p-5">
          <HeartHandshake className="h-5 w-5 text-[#fdb022]" />
          <p className="num mt-3 text-2xl font-bold text-white">{rounds.length}</p>
          <p className="text-xs text-slate-500">Rounds settled all time</p>
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel className="p-5">
          <h3 className="font-display text-lg font-bold text-white">Limits</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="daily" className="mb-1.5 block text-xs text-slate-400">Daily play-credit limit (0 = off)</label>
              <div className="flex gap-2">
                <input id="daily" type="number" min={0} value={daily} onChange={(e) => setDaily(Number(e.target.value))}
                  className="num flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
                <PrimaryButton className="px-4 py-2 text-xs" onClick={() => { setResponsible({ dailyLimit: daily }); toast.success('Daily limit updated'); }}>Save</PrimaryButton>
              </div>
            </div>
            <div>
              <label htmlFor="weekly" className="mb-1.5 block text-xs text-slate-400">Weekly play-credit limit (0 = off)</label>
              <div className="flex gap-2">
                <input id="weekly" type="number" min={0} value={weekly} onChange={(e) => setWeekly(Number(e.target.value))}
                  className="num flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
                <PrimaryButton className="px-4 py-2 text-xs" onClick={() => { setResponsible({ weeklyLimit: weekly }); toast.success('Weekly limit updated'); }}>Save</PrimaryButton>
              </div>
              <p className="num mt-1 text-[11px] text-slate-600">Staked this week: {fmtCredits(spentWeek)}</p>
            </div>
            <div>
              <label htmlFor="reminder" className="mb-1.5 block text-xs text-slate-400">Reality-check reminder</label>
              <select id="reminder" value={responsible.sessionReminderMinutes} onChange={(e) => { setResponsible({ sessionReminderMinutes: Number(e.target.value) }); toast.success('Reminder interval updated'); }}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
                <option value={0}>Off</option><option value={15}>Every 15 minutes</option><option value={30}>Every 30 minutes</option>
                <option value={60}>Every hour</option><option value={120}>Every 2 hours</option>
              </select>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div><p className="text-sm font-medium text-white">Self-exclusion simulation</p>
                <p className="text-xs text-slate-500">Blocks all simulator games until you switch it off.</p></div>
              <Switch checked={responsible.selfExcluded} onCheckedChange={(v) => { setResponsible({ selfExcluded: v }); toast(v ? 'Self-exclusion enabled' : 'Self-exclusion lifted'); }} />
            </div>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">Take a break</h3>
            <p className="mt-1 text-xs text-slate-400">Pause game access while keeping full read access to your history and account pages.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {breaks.map((b) => (
                <GhostButton key={b.label} className="py-2 text-xs" onClick={() => startBreak(b.hours)}>{b.label}</GhostButton>
              ))}
            </div>
            {responsible.coolOffUntil && new Date(responsible.coolOffUntil) > new Date() && (
              <div className="mt-4 rounded-xl border border-[#fdb022]/30 bg-[#fdb022]/[0.08] p-3 text-xs text-[#fdd08a]">
                <p className="flex items-center gap-1.5 font-semibold"><ShieldOff className="h-3.5 w-3.5" /> Cool-off active</p>
                <p className="mt-1">Games unlock at {new Date(responsible.coolOffUntil).toLocaleString()}.</p>
                <button className="mt-2 underline" onClick={() => { setResponsible({ coolOffUntil: null }); toast('Cool-off ended'); }}>End cool-off early (simulator only)</button>
              </div>
            )}
          </Panel>

          <Panel className="p-5">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white"><Info className="h-4 w-4 text-[#14f1d9]" /> Getting support</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              NovaVault is a simulator with no real-money wagering, but gambling harm is real. If betting is affecting you or
              someone close to you, free confidential help is available.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
              <li>• BeGambleAware — begambleaware.org</li>
              <li>• National Council on Problem Gambling — ncpgambling.org</li>
              <li>• Gambling Therapy — gamblingtherapy.org</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill tone="green">No loss-chasing prompts</Pill>
              <Pill tone="green">No fake urgency</Pill>
              <Pill tone="green">No dark patterns</Pill>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
};

export default ResponsiblePlayPage;
