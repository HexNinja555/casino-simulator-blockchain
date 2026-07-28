import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { games } from '@/data/games';
import { mediaAssets } from '@/data/media';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading } from '@/components/common/Ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fmtCredits, fmtDateTime } from '@/lib/format';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { Shield, Users, Activity, Gamepad2, Coins, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const tabForPath = (p: string) => {
  if (p.includes('users')) return 'users';
  if (p.includes('games')) return 'games';
  if (p.includes('promotions')) return 'promotions';
  if (p.includes('transactions')) return 'ledger';
  if (p.includes('support')) return 'support';
  if (p.includes('audit')) return 'audit';
  if (p.includes('analytics')) return 'analytics';
  if (p.includes('settings')) return 'settings';
  return 'overview';
};

export const AdminPage: React.FC = () => {
  const { pathname } = useLocation();
  const {
    ledger, rounds, credits, bonus, disabledGames, toggleGameEnabled, auditLog, adminAction,
    addPromotion, adjustBalance, tickets, prefs, allPromotions, wallet, vipXp, notifications,
  } = useCasino();
  const [promoTitle, setPromoTitle] = useState('');
  const [promoReward, setPromoReward] = useState(2500);
  const [promoBody, setPromoBody] = useState('');
  const [gameQuery, setGameQuery] = useState('');

  const wagered = rounds.reduce((a, r) => a + r.stake, 0);
  const paid = rounds.reduce((a, r) => a + r.payout, 0);

  const chartData = useMemo(() => {
    const buckets: Record<string, { day: string; wagered: number; payout: number }> = {};
    rounds.slice().reverse().forEach((r) => {
      const day = new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      buckets[day] = buckets[day] || { day, wagered: 0, payout: 0 };
      buckets[day].wagered += r.stake;
      buckets[day].payout += r.payout;
    });
    const list = Object.values(buckets);
    return list.length ? list : [{ day: 'Today', wagered: 0, payout: 0 }];
  }, [rounds]);

  const gameVolume = useMemo(() => {
    const m: Record<string, number> = {};
    rounds.forEach((r) => { m[r.game] = (m[r.game] || 0) + r.stake; });
    return Object.entries(m).map(([game, volume]) => ({ game: game.split(' ')[0], volume })).slice(0, 8);
  }, [rounds]);

  const metrics = [
    { icon: Users, label: 'Registered demo users', value: '1' },
    { icon: Activity, label: 'Active sessions', value: '1' },
    { icon: Gamepad2, label: 'Rounds settled', value: rounds.length.toLocaleString() },
    { icon: Coins, label: 'Simulated wager volume', value: fmtCredits(wagered) },
    { icon: TrendingUp, label: 'Simulated payout volume', value: fmtCredits(paid) },
    { icon: Shield, label: 'Ledger entries', value: ledger.length.toLocaleString() },
  ];

  const createPromo = () => {
    if (!promoTitle.trim()) { toast.error('Give the promotion a title'); return; }
    addPromotion({
      id: `promo_custom_${Date.now()}`,
      slug: promoTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: promoTitle,
      short: promoBody || `${promoReward.toLocaleString()} play credits for eligible simulator accounts.`,
      full: promoBody || `Created from the admin simulator. Grants ${promoReward.toLocaleString()} play credits on claim.`,
      terms: ['Created by an operator in the admin simulator.', 'One claim per account.', 'Play credits carry no monetary value.'],
      image: mediaAssets.promotions[Math.floor(Math.random() * mediaAssets.promotions.length)],
      reward: promoReward,
      type: 'seasonal',
      endsInHours: 168,
    });
    setPromoTitle(''); setPromoBody('');
    toast.success('Promotion published', { description: 'It is live on the promotions page and an audit entry was written.' });
  };

  const filteredGames = games.filter((g) => g.title.toLowerCase().includes(gameQuery.toLowerCase()));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Operator tools" title="Admin simulator"
        subtitle="A protected operator console. Every mutation writes an audit-log record. Signed in as Super Admin in this demo build." />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Pill tone="violet"><Shield className="h-3 w-3" /> Super Admin</Pill>
        <Pill>Product Admin</Pill><Pill>Support Agent</Pill><Pill>Content Manager</Pill>
        <Pill>Risk Analyst</Pill><Pill>Read-Only Analyst</Pill>
      </div>

      <Tabs defaultValue={tabForPath(pathname)}>
        <TabsList className="mb-6 flex w-full flex-wrap justify-start gap-1 bg-white/[0.04] p-1">
          {[['overview', 'Overview'], ['users', 'Users'], ['games', 'Games'], ['promotions', 'Promotions'],
            ['ledger', 'Ledger'], ['support', 'Support'], ['analytics', 'Analytics'], ['audit', 'Audit log'], ['settings', 'Settings']].map(([v, l]) => (
            <TabsTrigger key={v} value={v} className="text-xs data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">{l}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((m) => (
              <Panel key={m.label} className="p-5">
                <m.icon className="h-5 w-5 text-slate-500" />
                <p className="num mt-3 text-2xl font-bold text-white">{m.value}</p>
                <p className="text-xs text-slate-500">{m.label}</p>
              </Panel>
            ))}
          </div>
          <Panel className="mt-4 p-5">
            <p className="mb-4 font-display font-semibold text-white">Wager vs payout volume</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#0d1018', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
                  <Line type="monotone" dataKey="wagered" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="payout" stroke="#14f1d9" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="users">
          <Panel className="p-5">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-slate-500">
                <tr><th className="py-2">Account</th><th>Balance</th><th>XP</th><th>Wallet</th><th>Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                <tr>
                  <td className="py-3 font-medium text-white">{prefs.alias} <Pill tone="teal">demo</Pill></td>
                  <td className="num text-slate-300">{fmtCredits(credits + bonus)}</td>
                  <td className="num text-slate-300">{vipXp.toLocaleString()}</td>
                  <td className="text-slate-400">{wallet.connected ? wallet.provider : 'Not linked'}</td>
                  <td>
                    <div className="flex gap-2">
                      <GhostButton className="px-3 py-1.5 text-xs" onClick={() => { adjustBalance(5000, 'Admin credit grant'); toast.success('Granted 5,000 credits'); }}>Grant 5k</GhostButton>
                      <GhostButton className="px-3 py-1.5 text-xs" onClick={() => { adminAction('ACCOUNT_SUSPENDED', prefs.alias); toast('Suspension recorded in the audit log (simulated)'); }}>Suspend</GhostButton>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-4 text-xs text-slate-500">In a multi-tenant deployment this table paginates across all demo accounts with server-side search and role-scoped actions.</p>
          </Panel>
        </TabsContent>

        <TabsContent value="games">
          <Panel className="p-5">
            <input value={gameQuery} onChange={(e) => setGameQuery(e.target.value)} placeholder="Search the catalogue…" aria-label="Search games"
              className="mb-4 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
            <div className="max-h-[520px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-[#0d1018] text-xs uppercase tracking-wider text-slate-500">
                  <tr><th className="py-2">Game</th><th className="hidden sm:table-cell">Provider</th><th>RTP</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredGames.map((g) => {
                    const off = disabledGames.includes(g.id);
                    return (
                      <tr key={g.id}>
                        <td className="py-2.5">
                          <div className="flex items-center gap-2">
                            <img src={g.image} alt="" className="h-8 w-12 rounded object-cover" loading="lazy" />
                            <span className="text-white">{g.title}</span>
                          </div>
                        </td>
                        <td className="hidden text-slate-400 sm:table-cell">{g.provider}</td>
                        <td className="num text-slate-400">{g.rtp}%</td>
                        <td><Pill tone={off ? 'red' : 'green'}>{off ? 'Disabled' : 'Live'}</Pill></td>
                        <td>
                          <GhostButton className="px-3 py-1.5 text-xs" onClick={() => toggleGameEnabled(g.id)}>{off ? 'Enable' : 'Disable'}</GhostButton>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="promotions">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Create a promotion</h3>
              <div className="mt-4 space-y-3">
                <input value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} placeholder="Promotion title" aria-label="Promotion title"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
                <input type="number" value={promoReward} onChange={(e) => setPromoReward(Number(e.target.value))} aria-label="Reward credits"
                  className="num w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
                <textarea value={promoBody} onChange={(e) => setPromoBody(e.target.value)} rows={3} placeholder="Description shown on the promotions page" aria-label="Description"
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
                <PrimaryButton className="w-full" onClick={createPromo}>Publish promotion</PrimaryButton>
              </div>
            </Panel>
            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Live promotions ({allPromotions.length})</h3>
              <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
                {allPromotions.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div><p className="text-sm font-medium text-white">{p.title}</p><p className="num text-xs text-[#32d583]">+{p.reward.toLocaleString()}</p></div>
                    <Pill tone="violet" className="capitalize">{p.type}</Pill>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="ledger">
          <Panel className="p-5">
            <div className="max-h-[560px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-[#0d1018] text-xs uppercase tracking-wider text-slate-500">
                  <tr><th className="py-2">Type</th><th>Note</th><th className="hidden md:table-cell">Reference</th><th className="text-right">Amount</th><th className="hidden lg:table-cell">Time</th></tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {ledger.map((l) => (
                    <tr key={l.id}>
                      <td className="py-2.5"><Pill>{l.type.replace(/_/g, ' ').toLowerCase()}</Pill></td>
                      <td className="text-slate-300">{l.note}</td>
                      <td className="num hidden text-slate-500 md:table-cell">{l.reference}</td>
                      <td className={cn('num text-right', l.amount >= 0 ? 'text-[#32d583]' : 'text-[#f97066]')}>{fmtCredits(l.amount)}</td>
                      <td className="num hidden text-slate-500 lg:table-cell">{fmtDateTime(l.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="support">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">Support queue ({tickets.length})</h3>
            {tickets.length === 0 ? <p className="mt-3 text-sm text-slate-500">No open tickets in this simulator session.</p> : (
              <div className="mt-3 space-y-2">
                {tickets.map((t) => (
                  <div key={t.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-white">{t.subject}</p>
                      <Pill tone={t.status === 'Resolved' ? 'green' : 'amber'}>{t.status}</Pill>
                    </div>
                    <p className="num text-[11px] text-slate-500">{t.id} · {t.category}</p>
                    <GhostButton className="mt-2 px-3 py-1.5 text-xs" onClick={() => { adminAction('TICKET_REVIEWED', t.id); toast.success('Ticket marked reviewed'); }}>Mark reviewed</GhostButton>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <p className="mb-4 font-display font-semibold text-white">Wager volume by game</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gameVolume.length ? gameVolume : [{ game: 'None', volume: 0 }]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="game" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ background: '#0d1018', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                    <Bar dataKey="volume" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel className="p-5">
              <p className="mb-4 font-display font-semibold text-white">Platform counters</p>
              <div className="space-y-3 text-sm">
                {[
                  ['Notifications delivered', notifications.length],
                  ['Promotion claims available', allPromotions.length],
                  ['Games disabled', disabledGames.length],
                  ['Audit entries', auditLog.length],
                  ['Average stake', rounds.length ? Math.round(wagered / rounds.length) : 0],
                  ['Return to player (session)', wagered ? `${((paid / wagered) * 100).toFixed(1)}%` : '—'],
                ].map(([l, v]) => (
                  <div key={String(l)} className="flex justify-between border-b border-white/[0.05] pb-2">
                    <span className="text-slate-400">{l}</span><span className="num text-white">{String(v)}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="audit">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">Audit log</h3>
            {auditLog.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No admin mutations recorded yet. Disable a game or publish a promotion to generate an entry.</p>
            ) : (
              <table className="mt-3 w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-slate-500"><tr><th className="py-2">Actor</th><th>Action</th><th>Target</th><th className="hidden sm:table-cell">Time</th></tr></thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {auditLog.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2 text-white">{a.actor}</td>
                      <td><Pill tone="violet">{a.action}</Pill></td>
                      <td className="text-slate-400">{a.target}</td>
                      <td className="num hidden text-slate-500 sm:table-cell">{fmtDateTime(a.at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="settings">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">System settings & feature flags</h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {[
                ['APP_MODE', 'demo'], ['GAMBLING_MODE', 'play_credits_only'], ['SOLANA_NETWORK', 'devnet'],
                ['REAL_MONEY_ENABLED', 'false'], ['WITHDRAWALS_ENABLED', 'false'], ['KYC_REQUIRED', 'false'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2.5">
                  <span className="num text-xs text-slate-400">{k}</span>
                  <Pill tone={v === 'false' ? 'red' : 'teal'}>{v}</Pill>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-[#fdb022]/25 bg-[#fdb022]/[0.07] p-4 text-xs leading-relaxed text-[#fdd08a]">
              Real-money mode is blocked by the server-side compliance gate. Enabling it requires operatorLicensed,
              approvedJurisdictionsConfigured, kycProviderConfigured, amlProviderConfigured, geolocationProviderConfigured,
              responsibleGamingConfigured, auditedGameProviderConfigured, custodyAndPaymentProvidersApproved and
              securityAuditCompleted to all be true. Only responsibleGamingConfigured is satisfied in this build.
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPage;
