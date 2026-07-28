import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { useUi } from '@/contexts/UiContext';
import { games, playableGames } from '@/data/games';
import { heroSlides, whyPlay, platformStats, promotions, missionDefs, tournaments, faqArticles, vipTiers } from '@/data/content';
import { mediaAssets } from '@/data/media';
import GameCard from '@/components/casino/GameCard';
import { Panel, Pill, SectionHeading, PrimaryButton, GhostButton, CountUp, DemoBadge, ProgressBar } from '@/components/common/Ui';
import { fmtCredits } from '@/lib/format';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Play, Wallet, ShieldCheck, ScrollText, HeartHandshake, Zap, Crown, Target, Trophy,
  Smartphone, ArrowRight, Sparkles, Coins,
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = { ShieldCheck, ScrollText, Wallet, HeartHandshake };

const AppLayout: React.FC = () => {
  const { credits, bonus, tier, nextTier, vipXp, metrics, claimedMissions, rounds, devnetSol } = useCasino();
  const { openWallet, openCashier } = useUi();
  const [slide, setSlide] = useState(0);
  const [online, setOnline] = useState(platformStats[0].value);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % heroSlides.length), 9000);
    const p = setInterval(() => setOnline((o) => o + Math.floor(Math.random() * 21) - 10), 3000);
    return () => { clearInterval(t); clearInterval(p); };
  }, []);

  const hero = heroSlides[slide];
  const trending = [...games].sort((a, b) => b.trendingScore - a.trendingScore).slice(0, 10);
  const originals = games.filter((g) => g.playable);
  const newest = [...games].sort((a, b) => a.releasedDaysAgo - b.releasedDaysAgo).slice(0, 10);
  const slots = games.filter((g) => g.category === 'slots').slice(0, 10);
  const tables = games.filter((g) => g.categories.includes('table')).slice(0, 10);
  const activeMissions = missionDefs.filter((m) => !claimedMissions.includes(m.id)).slice(0, 3);
  const recentWins = rounds.filter((r) => r.payout > 0).slice(0, 5);

  return (
    <div>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <img src={hero.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07080d] via-[#07080d]/85 to-transparent" />
        <div className="absolute inset-0 grid-lines opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
            <div key={slide} className="animate-rise">
              <DemoBadge />
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#14f1d9]">{hero.eyebrow}</p>
              <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
                <span className="gradient-text">{hero.title}</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">{hero.body}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={hero.primary.to}>
                  <PrimaryButton className="px-7 py-3 text-base"><Play className="h-4 w-4 fill-white" /> {hero.primary.label}</PrimaryButton>
                </Link>
                {'action' in hero.secondary ? (
                  <GhostButton className="px-7 py-3 text-base" onClick={openWallet}><Wallet className="h-4 w-4" /> {hero.secondary.label}</GhostButton>
                ) : (
                  <Link to={(hero.secondary as { to: string }).to}>
                    <GhostButton className="px-7 py-3 text-base">{hero.secondary.label}</GhostButton>
                  </Link>
                )}
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <div>
                  <p className="num text-2xl font-bold text-white"><CountUp value={online} /></p>
                  <p className="text-xs text-slate-500">Simulated players online</p>
                </div>
                {platformStats.slice(1).map((s) => (
                  <div key={s.label}>
                    <p className="num text-2xl font-bold text-white">{s.value.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex gap-2">
                {heroSlides.map((_, i) => (
                  <button key={i} onClick={() => setSlide(i)} aria-label={`Go to slide ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === slide ? 'w-8 bg-[#14f1d9]' : 'w-3 bg-white/20'}`} />
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="animate-floaty">
                <Panel className="glow-violet p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-wider text-slate-500">Simulator balance</p>
                    <Pill tone="teal">Devnet</Pill>
                  </div>
                  <p className="num mt-3 text-4xl font-bold text-white"><CountUp value={credits + bonus} /></p>
                  <p className="text-xs text-slate-500">play credits · no monetary value</p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                      <p className="text-[11px] text-slate-500">Bonus credits</p>
                      <p className="num text-lg font-bold text-[#c4b5fd]">{fmtCredits(bonus)}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3">
                      <p className="text-[11px] text-slate-500">Devnet SOL</p>
                      <p className="num text-lg font-bold text-[#14f1d9]">{devnetSol.toFixed(3)}</p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-400">{tier.name}</span>
                      <span className="num text-slate-500">{nextTier ? `${vipXp}/${nextTier.xp} XP` : 'Max tier'}</span>
                    </div>
                    <ProgressBar value={vipXp} max={nextTier?.xp || vipXp || 1} />
                  </div>
                  <div className="mt-5 flex gap-2">
                    <PrimaryButton className="flex-1" onClick={() => openCashier('demo')}><Coins className="h-4 w-4" /> Claim credits</PrimaryButton>
                    <GhostButton onClick={openWallet}><Wallet className="h-4 w-4" /></GhostButton>
                  </div>
                </Panel>
              </div>
              <div className="pointer-events-none absolute -right-6 -top-8 hidden h-24 w-24 animate-spin-slow rounded-full bg-gradient-to-br from-[#14f1d9] to-[#8b5cf6] opacity-20 blur-2xl lg:block" />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {/* --------------------------------------------------------- originals */}
        <section className="mb-14">
          <SectionHeading eyebrow="Playable now" title="NovaVault Originals"
            subtitle="Six fully interactive simulators. Every round is generated from a committed seed and settled against your credit ledger."
            action={{ label: 'All originals', to: '/casino/originals' }} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {originals.map((g) => <GameCard key={g.id} game={g} compact />)}
          </div>
        </section>

        {/* ---------------------------------------------------------- trending */}
        <section className="mb-14">
          <SectionHeading eyebrow="Hot right now" title="Trending games" action={{ label: 'View lobby', to: '/casino' }} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {trending.slice(0, 10).map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>

        {/* -------------------------------------------------------- promotions */}
        <section className="mb-14">
          <SectionHeading eyebrow="Rewards" title="Current promotions"
            subtitle="Simulated offers that demonstrate a compliant promotional lifecycle: eligibility, terms, countdown and claim state."
            action={{ label: 'All promotions', to: '/promotions' }} />
          <div className="grid gap-4 md:grid-cols-3">
            {promotions.slice(0, 3).map((p) => (
              <Link key={p.id} to={`/promotions/${p.slug}`} className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d1018] transition hover:-translate-y-1 hover:border-[#8b5cf6]/50">
                <div className="relative h-36 overflow-hidden">
                  <img src={p.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1018] to-transparent" />
                  <Pill tone="violet" className="absolute left-3 top-3 capitalize">{p.type}</Pill>
                </div>
                <div className="p-4">
                  <p className="font-display font-semibold text-white">{p.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{p.short}</p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="num text-[#32d583]">+{p.reward.toLocaleString()} credits</span>
                    <span className="flex items-center gap-1 text-[#14f1d9]">View terms <ArrowRight className="h-3 w-3" /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------ missions + vip card */}
        <section className="mb-14 grid gap-4 lg:grid-cols-3">
          <Panel className="p-5 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white"><Target className="h-5 w-5 text-[#14f1d9]" /> Daily missions</h3>
              <Link to="/missions" className="text-xs text-[#14f1d9] hover:underline">All missions</Link>
            </div>
            <div className="space-y-3">
              {activeMissions.map((m) => {
                const progress = metrics[m.metric] || 0;
                return (
                  <div key={m.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-white">{m.title}</p>
                      <Pill tone="violet">+{m.reward} credits</Pill>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{m.description}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <ProgressBar value={progress} max={m.target} className="flex-1" />
                      <span className="num text-[11px] text-slate-400">{Math.min(progress, m.target)}/{m.target}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="relative overflow-hidden p-5">
            <img src={tier.image} alt="" className="absolute -right-6 -top-6 h-32 w-32 rounded-full object-cover opacity-30" />
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white"><Crown className="h-5 w-5 text-[#fdb022]" /> VIP progress</h3>
            <p className="mt-1 text-xs text-slate-500">Earned from play activity and missions — never from losses.</p>
            <p className="num mt-4 text-3xl font-bold" style={{ color: tier.color }}>{tier.name}</p>
            <div className="mt-3">
              <ProgressBar value={vipXp} max={nextTier?.xp || vipXp || 1} />
              <p className="num mt-1.5 text-xs text-slate-500">
                {nextTier ? `${(nextTier.xp - vipXp).toLocaleString()} XP to ${nextTier.name}` : 'Highest tier reached'}
              </p>
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
              {tier.benefits.map((b) => <li key={b} className="flex gap-2"><Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8b5cf6]" /> {b}</li>)}
            </ul>
            <Link to="/vip"><GhostButton className="mt-4 w-full">Open VIP club</GhostButton></Link>
          </Panel>
        </section>

        {/* -------------------------------------------------------------- rows */}
        <section className="mb-14">
          <SectionHeading eyebrow="Reels" title="Popular slots" action={{ label: 'All slots', to: '/casino/slots' }} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {slots.slice(0, 5).map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>

        <section className="mb-14">
          <SectionHeading eyebrow="Felt" title="Table games & simulated live" action={{ label: 'All table games', to: '/casino/table-games' }} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {tables.slice(0, 5).map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>

        <section className="mb-14">
          <SectionHeading eyebrow="Fresh" title="New releases" action={{ label: 'See what is new', to: '/casino/new' }} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {newest.slice(0, 5).map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>

        {/* -------------------------------------------------------- tournaments */}
        <section className="mb-14">
          <SectionHeading eyebrow="Compete" title="Active tournaments"
            subtitle="Simulated prize pools paid in play credits. Leaderboards use display aliases only."
            action={{ label: 'All tournaments', to: '/tournaments' }} />
          <div className="grid gap-4 md:grid-cols-2">
            {tournaments.slice(0, 2).map((t) => (
              <Link key={t.id} to={`/tournaments/${t.slug}`} className="group relative overflow-hidden rounded-2xl border border-white/[0.07]">
                <img src={t.image} alt="" className="h-44 w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#07080d] via-[#07080d]/70 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-center p-6">
                  <Pill tone="amber" className="w-fit"><Trophy className="h-3 w-3" /> {t.endsInHours}h remaining</Pill>
                  <p className="mt-2 font-display text-xl font-bold text-white">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.game} · {t.entrants.toLocaleString()} entrants</p>
                  <p className="num mt-2 text-lg font-bold text-[#14f1d9]">{t.prizePool.toLocaleString()} credit pool</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* -------------------------------------------------------- recent wins */}
        <section className="mb-14">
          <SectionHeading eyebrow="Your activity" title="Recent simulated wins" action={{ label: 'Full history', to: '/transactions' }} />
          <Panel className="p-4">
            {recentWins.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No settled wins yet. Open an original and place your first play-credit round.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-slate-500"><tr><th className="pb-2">Game</th><th>Outcome</th><th>Stake</th><th>Payout</th></tr></thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {recentWins.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 font-medium text-white">{r.game}</td>
                      <td className="text-xs text-slate-400">{r.outcome}</td>
                      <td className="num text-slate-400">{r.stake}</td>
                      <td className="num font-semibold text-[#32d583]">+{r.payout}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </section>

        {/* ------------------------------------------------------------ why play */}
        <section className="mb-14">
          <SectionHeading center eyebrow="Built differently" title="Why play on NovaVault"
            subtitle="A simulator engineered like production infrastructure: server-settled rounds, auditable ledgers and responsible defaults." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {whyPlay.map((w) => {
              const Icon = iconMap[w.icon] || ShieldCheck;
              return (
                <Panel key={w.title} className="p-5 transition hover:-translate-y-1 hover:border-[#8b5cf6]/40">
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#8b5cf6]/25 to-[#14f1d9]/20">
                    <Icon className="h-5 w-5 text-[#c4b5fd]" />
                  </div>
                  <p className="mt-3 font-display font-semibold text-white">{w.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{w.body}</p>
                </Panel>
              );
            })}
          </div>
        </section>

        {/* ------------------------------------------------------------- devnet */}
        <section className="mb-14 grid gap-4 lg:grid-cols-2">
          <Panel className="relative overflow-hidden p-6">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#14f1d9]/10 blur-3xl" />
            <Pill tone="teal">Solana Devnet</Pill>
            <h3 className="mt-3 font-display text-2xl font-bold text-white">Wallets, without the risk</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Link Phantom, Solflare or Backpack on Devnet, or use the built-in mock wallet. Ownership is proven with a
              single-use signed message — never a seed phrase, never a value transfer, and never on Mainnet.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {['Nonce challenge with 120 second expiry', 'Server-side signature verification', 'Network mismatch detection', 'RPC abstraction pinned to Devnet'].map((x) => (
                <li key={x} className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#14f1d9]" /> {x}</li>
              ))}
            </ul>
            <div className="mt-5 flex gap-2">
              <PrimaryButton onClick={openWallet}><Wallet className="h-4 w-4" /> Connect a wallet</PrimaryButton>
              <Link to="/fairness"><GhostButton>How fairness works</GhostButton></Link>
            </div>
          </Panel>

          <Panel className="relative overflow-hidden p-6">
            <img src={mediaAssets.promotions[2]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
            <div className="relative">
              <Pill tone="violet"><Smartphone className="h-3 w-3" /> Mobile ready</Pill>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">Designed for every screen</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                The full lobby, all six simulators, the cashier and responsible-play controls adapt from ultrawide desktop
                down to a phone, with a sticky bottom navigation and reduced-motion support throughout.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {[['6', 'Playable games'], ['50', 'Catalogue titles'], ['WCAG', '2.2 AA target']].map(([v, l]) => (
                  <div key={l} className="rounded-xl border border-white/10 bg-black/30 p-3">
                    <p className="num text-lg font-bold text-white">{v}</p>
                    <p className="text-[11px] text-slate-500">{l}</p>
                  </div>
                ))}
              </div>
              <Link to="/casino"><PrimaryButton className="mt-5"><Zap className="h-4 w-4" /> Enter the lobby</PrimaryButton></Link>
            </div>
          </Panel>
        </section>

        {/* -------------------------------------------------- responsible play */}
        <section className="mb-14">
          <Panel className="grid gap-6 p-6 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <Pill tone="green"><HeartHandshake className="h-3 w-3" /> Responsible by default</Pill>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">Controls that ship switched on</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                Reality checks run hourly out of the box. You can cap daily and weekly play-credit spend, limit session length,
                start a cool-off, or simulate a self-exclusion. There are no dark patterns, no loss-chasing prompts, and no
                celebrations for spending more.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/responsible-play"><PrimaryButton>Open responsible play</PrimaryButton></Link>
                <Link to="/demo-disclosure"><GhostButton>Read the demo disclosure</GhostButton></Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {vipTiers.slice(0, 4).map((t) => (
                <div key={t.id} className="rounded-xl border border-white/10 bg-black/25 p-3 text-center">
                  <img src={t.image} alt={`${t.name} tier emblem`} className="mx-auto h-12 w-12 rounded-full object-cover" />
                  <p className="mt-2 text-xs font-semibold" style={{ color: t.color }}>{t.name}</p>
                  <p className="num text-[10px] text-slate-500">{t.xp.toLocaleString()} XP</p>
                </div>
              ))}
            </div>
          </Panel>
        </section>

        {/* ----------------------------------------------------------------- faq */}
        <section className="mb-6">
          <SectionHeading center eyebrow="Questions" title="Frequently asked questions"
            subtitle="Straight answers about credits, Devnet, fairness and responsible play." />
          <Panel className="p-2 sm:p-4">
            <Accordion type="single" collapsible className="w-full">
              {faqArticles.slice(0, 8).map((f) => (
                <AccordionItem key={f.id} value={f.id} className="border-white/[0.06]">
                  <AccordionTrigger className="text-left text-sm font-medium text-white hover:no-underline">{f.question}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-slate-400">{f.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Panel>
          <div className="mt-4 text-center">
            <Link to="/support"><GhostButton>Visit the support centre</GhostButton></Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AppLayout;
