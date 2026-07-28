import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, EmptyState } from '@/components/common/Ui';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { countdown } from '@/lib/format';
import { vipTiers, tierForXp } from '@/data/content';
import { Clock, Check, Lock, ChevronRight } from 'lucide-react';

export const PromotionsPage: React.FC = () => {
  const { slug } = useParams();
  const { allPromotions, claimedPromotions, claimPromotion, wallet, vipXp } = useCasino();
  const [termsFor, setTermsFor] = useState<string | null>(null);

  const single = slug ? allPromotions.find((p) => p.slug === slug) : null;
  const list = single ? [single] : allPromotions;
  const currentTier = tierForXp(vipXp);

  if (slug && !single) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState title="Promotion not found" body="This offer has ended or never existed in the simulator."
          action={<Link to="/promotions"><PrimaryButton>All promotions</PrimaryButton></Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SectionHeading
        eyebrow="Rewards"
        title={single ? single.title : 'Promotions centre'}
        subtitle={single ? single.short : 'Every offer below grants play credits only. Eligibility is evaluated server-side at claim time.'}
        action={single ? { label: 'All promotions', to: '/promotions' } : undefined}
      />

      <div className={single ? '' : 'grid gap-5 md:grid-cols-2 lg:grid-cols-3'}>
        {list.map((p) => {
          const claimed = claimedPromotions.includes(p.id);
          const walletBlocked = p.requiresWallet && !wallet.connected;
          const tierBlocked = p.minTier ? currentTier.id < p.minTier : false;
          const locked = walletBlocked || tierBlocked;
          return (
            <Panel key={p.id} className="overflow-hidden">
              <div className="relative h-40">
                <img src={p.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] via-[#0d1018]/40 to-transparent" />
                <Pill tone="violet" className="absolute left-3 top-3 capitalize">{p.type}</Pill>
                <Pill tone="amber" className="absolute right-3 top-3"><Clock className="h-3 w-3" /> {countdown(p.endsInHours)} left</Pill>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{single ? p.full : p.short}</p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <Pill tone="green">+{p.reward.toLocaleString()} credits</Pill>
                  {p.bonus ? <Pill tone="violet">+{p.bonus.toLocaleString()} bonus</Pill> : null}
                  {p.requiresWallet && <Pill tone={wallet.connected ? 'green' : 'red'}>Wallet required</Pill>}
                  {p.minTier ? <Pill tone={tierBlocked ? 'red' : 'green'}>{vipTiers[p.minTier - 1].name}+</Pill> : null}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <PrimaryButton onClick={() => claimPromotion(p.id)} disabled={claimed || locked}>
                    {claimed ? <><Check className="h-4 w-4" /> Claimed</> : locked ? <><Lock className="h-4 w-4" /> Locked</> : 'Claim offer'}
                  </PrimaryButton>
                  <GhostButton onClick={() => setTermsFor(p.id)}>Full terms</GhostButton>
                  {!single && <Link to={`/promotions/${p.slug}`}><GhostButton>Details <ChevronRight className="h-3.5 w-3.5" /></GhostButton></Link>}
                </div>

                {locked && (
                  <p className="mt-3 text-xs text-[#fdb022]">
                    {walletBlocked ? 'Connect the mock or a Devnet wallet to unlock this claim.' : `Reach ${vipTiers[(p.minTier || 1) - 1].name} tier to unlock this claim.`}
                  </p>
                )}

                {single && (
                  <div className="mt-6 rounded-xl border border-white/[0.06] bg-black/25 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Terms</p>
                    <ul className="space-y-1.5 text-xs text-slate-400">
                      {p.terms.map((t) => <li key={t} className="flex gap-2"><span className="text-[#8b5cf6]">•</span> {t}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </Panel>
          );
        })}
      </div>

      <Dialog open={termsFor !== null} onOpenChange={(v) => !v && setTermsFor(null)}>
        <DialogContent className="border-white/10 bg-[#0d1018] text-white">
          <DialogHeader><DialogTitle className="font-display">Promotion terms</DialogTitle></DialogHeader>
          {(() => {
            const p = allPromotions.find((x) => x.id === termsFor);
            if (!p) return null;
            return (
              <div>
                <p className="text-sm font-semibold text-white">{p.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{p.full}</p>
                <ul className="mt-4 space-y-2 text-xs text-slate-400">
                  {p.terms.map((t) => <li key={t} className="flex gap-2"><span className="text-[#8b5cf6]">•</span> {t}</li>)}
                </ul>
                <p className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-slate-500">
                  All rewards are play credits with no monetary value. Nothing on this platform can be purchased or redeemed.
                </p>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PromotionsPage;
