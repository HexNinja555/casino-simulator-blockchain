import React from 'react';
import { useCasino } from '@/contexts/CasinoContext';
import { vipTiers } from '@/data/content';
import { Panel, Pill, PrimaryButton, SectionHeading, ProgressBar } from '@/components/common/Ui';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { fmtCredits } from '@/lib/format';
import { Crown, Sparkles, Check } from 'lucide-react';
import { toast } from 'sonner';

export const VipPage: React.FC = () => {
  const { tier, nextTier, vipXp, addCredits, ledger } = useCasino();
  const rewardHistory = ledger.filter((l) => l.type === 'VIP_REWARD').slice(0, 6);

  const claimWeekly = () => {
    addCredits(tier.weeklyReward, 'VIP_REWARD', `${tier.name} weekly VIP reward`);
    toast.success('Weekly VIP reward claimed', { description: `${tier.weeklyReward.toLocaleString()} credits added to your balance.` });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Loyalty" title="VIP Club"
        subtitle="Six tiers earned through play activity, missions and achievements. Progression is never tied to losses." />

      <Panel className="relative overflow-hidden p-6">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl" style={{ background: `${tier.color}22` }} />
        <div className="relative grid gap-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
          <img src={tier.image} alt={`${tier.name} tier emblem`} className="h-28 w-28 rounded-2xl object-cover ring-2" style={{ boxShadow: `0 0 40px -10px ${tier.color}` }} />
          <div>
            <Pill tone="violet"><Crown className="h-3 w-3" /> Current tier</Pill>
            <h2 className="mt-2 font-display text-3xl font-bold" style={{ color: tier.color }}>{tier.name}</h2>
            <div className="mt-3 max-w-md">
              <ProgressBar value={vipXp} max={nextTier?.xp || vipXp || 1} />
              <p className="num mt-1.5 text-xs text-slate-400">
                {vipXp.toLocaleString()} XP {nextTier ? `· ${(nextTier.xp - vipXp).toLocaleString()} to ${nextTier.name}` : '· highest tier reached'}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill tone="teal">Cashback {tier.cashback}</Pill>
              <Pill tone="amber">Mission {tier.multiplier}</Pill>
              <Pill>Weekly {tier.weeklyReward.toLocaleString()} credits</Pill>
            </div>
          </div>
          <PrimaryButton onClick={claimWeekly}>Claim weekly reward</PrimaryButton>
        </div>
      </Panel>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {vipTiers.map((t) => {
          const current = t.id === tier.id;
          const reached = vipXp >= t.xp;
          return (
            <Panel key={t.id} className={`overflow-hidden transition ${current ? 'border-[#8b5cf6]/60 glow-violet' : ''}`}>
              <div className="relative h-32">
                <img src={t.image} alt={`${t.name} tier illustration`} className="h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] to-transparent" />
                {current && <Pill tone="violet" className="absolute right-3 top-3">Your tier</Pill>}
                {reached && !current && <Pill tone="green" className="absolute right-3 top-3"><Check className="h-3 w-3" /> Reached</Pill>}
              </div>
              <div className="p-4">
                <p className="font-display text-lg font-bold" style={{ color: t.color }}>{t.name}</p>
                <p className="num text-xs text-slate-500">{t.xp.toLocaleString()} XP required</p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Cashback</p><p className="num font-bold text-white">{t.cashback}</p></div>
                  <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Missions</p><p className="num font-bold text-white">{t.multiplier}</p></div>
                  <div className="rounded-lg bg-black/30 p-2"><p className="text-slate-500">Weekly</p><p className="num font-bold text-white">{(t.weeklyReward / 1000).toFixed(1)}k</p></div>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-400">
                  {t.benefits.map((b) => <li key={b} className="flex gap-2"><Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8b5cf6]" /> {b}</li>)}
                </ul>
              </div>
            </Panel>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Panel className="p-5">
          <h3 className="font-display text-lg font-bold text-white">Reward history</h3>
          {rewardHistory.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No VIP rewards claimed yet. Your weekly chest is available above.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {rewardHistory.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-sm">
                  <span className="text-slate-300">{r.note}</span>
                  <span className="num text-[#32d583]">+{fmtCredits(r.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel className="p-5">
          <h3 className="font-display text-lg font-bold text-white">VIP questions</h3>
          <Accordion type="single" collapsible className="mt-2">
            <AccordionItem value="a" className="border-white/[0.06]">
              <AccordionTrigger className="text-sm text-white hover:no-underline">How is XP earned?</AccordionTrigger>
              <AccordionContent className="text-sm text-slate-400">Settled rounds award XP proportional to stake size, and every mission or achievement adds a fixed bonus. Losses never accelerate progression.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="b" className="border-white/[0.06]">
              <AccordionTrigger className="text-sm text-white hover:no-underline">Can a tier be lost?</AccordionTrigger>
              <AccordionContent className="text-sm text-slate-400">No. Tiers in the simulator are permanent once reached, so there is no pressure to keep playing to defend a level.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="c" className="border-white/[0.06]">
              <AccordionTrigger className="text-sm text-white hover:no-underline">What is the cashback simulation?</AccordionTrigger>
              <AccordionContent className="text-sm text-slate-400">It models how a licensed operator might return a percentage of net weekly spend as bonus credits. In this build it is illustrative and paid in play credits.</AccordionContent>
            </AccordionItem>
          </Accordion>
          <p className="mt-4 rounded-xl border border-[#32d583]/25 bg-[#32d583]/[0.06] p-3 text-xs leading-relaxed text-[#8ee9bb]">
            Reminder: loyalty tiers are entertainment features. They are not an incentive to extend a session. Take breaks and use the responsible-play controls whenever you want.
          </p>
        </Panel>
      </div>
    </div>
  );
};

export default VipPage;
