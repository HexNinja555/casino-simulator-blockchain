import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { missionDefs, achievementDefs } from '@/data/content';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading, ProgressBar } from '@/components/common/Ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fmtCredits } from '@/lib/format';
import { Target, Trophy, Gift, Crown, Check, Lock } from 'lucide-react';
import { useUi } from '@/contexts/UiContext';

const MissionList: React.FC<{ cadence: 'daily' | 'weekly' | 'lifetime' }> = ({ cadence }) => {
  const { metrics, claimedMissions, claimMission } = useCasino();
  const list = missionDefs.filter((m) => m.cadence === cadence);
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {list.map((m) => {
        const progress = metrics[m.metric] || 0;
        const done = progress >= m.target;
        const claimed = claimedMissions.includes(m.id);
        return (
          <Panel key={m.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-white">{m.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{m.description}</p>
              </div>
              <Pill tone={claimed ? 'green' : done ? 'violet' : 'slate'}>
                {claimed ? 'Claimed' : done ? 'Ready' : 'In progress'}
              </Pill>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <ProgressBar value={progress} max={m.target} className="flex-1" />
              <span className="num text-[11px] text-slate-400">{Math.min(progress, m.target)}/{m.target}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="num text-xs text-[#32d583]">+{m.reward.toLocaleString()} credits · {m.xp} XP</span>
              <PrimaryButton className="px-4 py-1.5 text-xs" disabled={!done || claimed} onClick={() => claimMission(m.id)}>
                {claimed ? <Check className="h-3.5 w-3.5" /> : done ? 'Claim' : <Lock className="h-3.5 w-3.5" />}
                {claimed ? 'Claimed' : done ? '' : 'Locked'}
              </PrimaryButton>
            </div>
          </Panel>
        );
      })}
    </div>
  );
};

export const RewardsPage: React.FC = () => {
  const { pathname } = useLocation();
  const { metrics, unlockedAchievements, claimedMissions, claimMission, rewardPoints, tier, credits } = useCasino();
  const { openCashier } = useUi();

  const defaultTab = pathname.includes('achievements') ? 'achievements' : pathname.includes('missions') ? 'missions' : 'overview';
  const readyMissions = missionDefs.filter((m) => !claimedMissions.includes(m.id) && (metrics[m.metric] || 0) >= m.target);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Progress" title="Rewards hub"
        subtitle="Missions, achievements and reward points earned from simulator activity. Progression never depends on losses." />

      <Tabs defaultValue={defaultTab}>
        <TabsList className="mb-6 grid w-full max-w-lg grid-cols-3 bg-white/[0.04]">
          <TabsTrigger value="overview" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Overview</TabsTrigger>
          <TabsTrigger value="missions" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Missions</TabsTrigger>
          <TabsTrigger value="achievements" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Gift, label: 'Play credits', value: fmtCredits(credits), tone: 'text-white' },
              { icon: Trophy, label: 'Reward points', value: rewardPoints.toLocaleString(), tone: 'text-[#14f1d9]' },
              { icon: Crown, label: 'VIP tier', value: tier.name, tone: 'text-[#fdb022]' },
              { icon: Target, label: 'Missions ready', value: String(readyMissions.length), tone: 'text-[#32d583]' },
            ].map((s) => (
              <Panel key={s.label} className="p-5">
                <s.icon className="h-5 w-5 text-slate-500" />
                <p className={`num mt-3 text-2xl font-bold ${s.tone}`}>{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </Panel>
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Ready to claim</h3>
              {readyMissions.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">Nothing to claim yet. Settle a few rounds to make progress on your daily set.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {readyMissions.map((m) => (
                    <div key={m.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                      <div><p className="text-sm font-medium text-white">{m.title}</p><p className="num text-xs text-[#32d583]">+{m.reward} credits</p></div>
                      <PrimaryButton className="px-4 py-1.5 text-xs" onClick={() => claimMission(m.id)}>Claim</PrimaryButton>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-4 flex gap-2">
                <PrimaryButton onClick={() => openCashier('demo')}>Claim daily credits</PrimaryButton>
                <Link to="/promotions"><GhostButton>Promotions</GhostButton></Link>
              </div>
            </Panel>

            <Panel className="p-5">
              <h3 className="font-display text-lg font-bold text-white">Achievement progress</h3>
              <p className="num mt-2 text-3xl font-bold text-white">{unlockedAchievements.length}<span className="text-base text-slate-500">/{achievementDefs.length}</span></p>
              <ProgressBar className="mt-3" value={unlockedAchievements.length} max={achievementDefs.length} />
              <div className="mt-4 flex flex-wrap gap-2">
                {achievementDefs.slice(0, 6).map((a) => (
                  <Pill key={a.id} tone={unlockedAchievements.includes(a.id) ? 'green' : 'slate'}>{a.title}</Pill>
                ))}
              </div>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="missions" className="space-y-8">
          {(['daily', 'weekly', 'lifetime'] as const).map((c) => (
            <div key={c}>
              <h3 className="mb-3 font-display text-lg font-bold capitalize text-white">{c} missions</h3>
              <MissionList cadence={c} />
            </div>
          ))}
        </TabsContent>

        <TabsContent value="achievements">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {achievementDefs.map((a) => {
              const unlocked = unlockedAchievements.includes(a.id);
              const progress = metrics[a.metric] || 0;
              return (
                <Panel key={a.id} className={`p-4 ${unlocked ? 'border-[#32d583]/30' : ''}`}>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white">{a.title}</p>
                    <Pill tone={unlocked ? 'green' : 'slate'}>{unlocked ? 'Unlocked' : `${a.xp} XP`}</Pill>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{a.description}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <ProgressBar value={progress} max={a.target} className="flex-1" tone={unlocked ? 'from-[#32d583] to-[#14f1d9]' : 'from-[#8b5cf6] to-[#14f1d9]'} />
                    <span className="num text-[11px] text-slate-500">{Math.min(progress, a.target)}/{a.target}</span>
                  </div>
                </Panel>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RewardsPage;
