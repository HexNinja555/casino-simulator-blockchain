import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, ProgressBar } from '@/components/common/Ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { fmtCredits, fmtDateTime, shortAddress } from '@/lib/format';
import { achievementDefs } from '@/data/content';
import { toast } from 'sonner';
import { ShieldCheck, KeyRound, Smartphone, RefreshCcw } from 'lucide-react';

const Row: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <div className="flex items-center justify-between gap-4 border-b border-white/[0.05] py-3 last:border-0">
    <div><p className="text-sm font-medium text-white">{label}</p>{hint && <p className="text-xs text-slate-500">{hint}</p>}</div>
    {children}
  </div>
);

export const ProfilePage: React.FC = () => {
  const { pathname } = useLocation();
  const { prefs, setPrefs, tier, nextTier, vipXp, rounds, credits, bonus, wallet, unlockedAchievements, resetAccount, createdAt } = useCasino();
  const [alias, setAlias] = useState(prefs.alias);

  const defaultTab = pathname.includes('security') ? 'security' : pathname.includes('preferences') ? 'preferences' : 'overview';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Account" title="Your profile"
        subtitle="Simulator identity, security posture and interface preferences." />

      <Panel className="mb-6 p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#14f1d9] font-display text-2xl font-bold text-white">
            {prefs.alias.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="font-display text-2xl font-bold text-white">{prefs.alias}</h2>
            <p className="num text-xs text-slate-500">Simulator account created {fmtDateTime(createdAt)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Pill tone="violet">{tier.name}</Pill>
              <Pill tone="teal">{wallet.connected ? `${wallet.provider} · ${shortAddress(wallet.address || '', 3)}` : 'No wallet linked'}</Pill>
              <Pill>Guest demo mode</Pill>
            </div>
            <div className="mt-3 max-w-sm">
              <ProgressBar value={vipXp} max={nextTier?.xp || vipXp || 1} />
              <p className="num mt-1 text-[11px] text-slate-500">{vipXp.toLocaleString()} XP {nextTier ? `→ ${nextTier.name}` : ''}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[['Balance', fmtCredits(credits + bonus)], ['Rounds', String(rounds.length)], ['Badges', `${unlockedAchievements.length}/${achievementDefs.length}`]].map(([l, v]) => (
              <div key={l} className="rounded-xl border border-white/10 bg-black/30 px-4 py-3">
                <p className="num text-lg font-bold text-white">{v}</p><p className="text-[11px] text-slate-500">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-6 grid w-full max-w-lg grid-cols-3 bg-white/[0.04]">
          <TabsTrigger value="overview" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Overview</TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Security</TabsTrigger>
          <TabsTrigger value="preferences" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Recent game history</h3>
              {rounds.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No rounds settled yet. <Link to="/casino/originals" className="text-[#14f1d9] hover:underline">Open an original</Link> to begin.</p>
              ) : (
                <table className="mt-3 w-full text-left text-xs">
                  <thead className="text-slate-500"><tr><th className="pb-2">Game</th><th>Outcome</th><th className="text-right">Payout</th></tr></thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {rounds.slice(0, 8).map((r) => (
                      <tr key={r.id}><td className="py-2 text-white">{r.game}</td><td className="text-slate-400">{r.outcome}</td>
                        <td className={`num text-right ${r.payout > 0 ? 'text-[#32d583]' : 'text-slate-500'}`}>{r.payout}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </Panel>
            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Achievements</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {achievementDefs.map((a) => (
                  <Pill key={a.id} tone={unlockedAchievements.includes(a.id) ? 'green' : 'slate'}>{a.title}</Pill>
                ))}
              </div>
              <Link to="/achievements"><GhostButton className="mt-4">Open achievements</GhostButton></Link>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">Security</h3>
            <div className="mt-2">
              <Row label="Session cookie" hint="HTTP-only, SameSite=Lax, rotated on privilege change">
                <Pill tone="green"><ShieldCheck className="h-3 w-3" /> Hardened</Pill>
              </Row>
              <Row label="Wallet challenge" hint="Single-use nonce with a 120 second expiry">
                <Pill tone={wallet.verified ? 'green' : 'slate'}>{wallet.verified ? 'Signature verified' : 'No wallet linked'}</Pill>
              </Row>
              <Row label="Password" hint="Guest demo accounts do not hold a password. Registering hashes with Argon2id.">
                <GhostButton className="py-2 text-xs" onClick={() => toast('Password management is disabled for guest demo accounts.')}><KeyRound className="h-3.5 w-3.5" /> Manage</GhostButton>
              </Row>
              <Row label="Two-factor authentication" hint="TOTP enrolment is stubbed in the simulator build.">
                <GhostButton className="py-2 text-xs" onClick={() => toast('2FA enrolment is a placeholder in the simulator build.')}><Smartphone className="h-3.5 w-3.5" /> Enrol</GhostButton>
              </Row>
              <Row label="Private keys" hint="This platform never requests or stores seed phrases or private keys.">
                <Pill tone="green">Never stored</Pill>
              </Row>
            </div>
            <p className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3 text-xs leading-relaxed text-slate-500">
              Server-side controls in this architecture include CSRF tokens, Zod-validated payloads, rate limiting, idempotency keys on every wallet-changing call and transaction-level locking on wager settlement.
            </p>
          </Panel>
        </TabsContent>

        <TabsContent value="preferences">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">Preferences</h3>
            <div className="mt-3">
              <Row label="Display alias" hint="Shown on leaderboards and the activity feed.">
                <div className="flex gap-2">
                  <input value={alias} onChange={(e) => setAlias(e.target.value)} aria-label="Display alias"
                    className="w-40 rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
                  <PrimaryButton className="px-3 py-1.5 text-xs" onClick={() => { setPrefs({ alias: alias || 'DemoPlayer' }); toast.success('Alias updated'); }}>Save</PrimaryButton>
                </div>
              </Row>
              <Row label="Sound effects"><Switch checked={prefs.sound} onCheckedChange={(v) => setPrefs({ sound: v })} /></Row>
              <Row label="Reduced motion" hint="Also respects your operating system preference."><Switch checked={prefs.reducedMotion} onCheckedChange={(v) => setPrefs({ reducedMotion: v })} /></Row>
              <Row label="Compact mode"><Switch checked={prefs.compact} onCheckedChange={(v) => setPrefs({ compact: v })} /></Row>
              <Row label="Anonymous leaderboards"><Switch checked={prefs.hideAddress} onCheckedChange={(v) => setPrefs({ hideAddress: v })} /></Row>
              <Row label="Product emails" hint="Simulator release notes only."><Switch checked={prefs.marketingEmails} onCheckedChange={(v) => setPrefs({ marketingEmails: v })} /></Row>
              <Row label="Analytics consent" hint="No wallet or identity data is ever sent."><Switch checked={prefs.analyticsConsent} onCheckedChange={(v) => setPrefs({ analyticsConsent: v })} /></Row>
              <Row label="Language" hint="English, Spanish, Portuguese, French, German and Japanese dictionaries are scaffolded.">
                <select value={prefs.language} onChange={(e) => setPrefs({ language: e.target.value })} aria-label="Language"
                  className="rounded-lg border border-white/10 bg-black/40 px-3 py-1.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
                  <option value="en">English</option><option value="es">Español</option><option value="pt">Português</option>
                  <option value="fr">Français</option><option value="de">Deutsch</option><option value="ja">日本語</option>
                </select>
              </Row>
            </div>
            <div className="mt-5 rounded-xl border border-[#f97066]/25 bg-[#f97066]/[0.06] p-4">
              <p className="text-sm font-semibold text-white">Reset demo account</p>
              <p className="mt-1 text-xs text-slate-400">Clears balances, ledger history, missions and VIP progress, then re-funds the starting package. This cannot be undone.</p>
              <GhostButton className="mt-3 border-[#f97066]/40 text-[#f97066]" onClick={() => { if (confirm('Reset the demo account? This cannot be undone.')) resetAccount(); }}>
                <RefreshCcw className="h-4 w-4" /> Reset account
              </GhostButton>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ProfilePage;
