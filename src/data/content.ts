import { mediaAssets } from './media';

/* -------------------------------------------------------------------------- */
/* Compliance + environment configuration                                      */
/* -------------------------------------------------------------------------- */

export const appConfig = {
  APP_NAME: 'NovaVault',
  APP_MODE: 'demo',
  GAMBLING_MODE: 'play_credits_only',
  SOLANA_NETWORK: 'devnet',
  REAL_MONEY_ENABLED: false,
  WITHDRAWALS_ENABLED: false,
  KYC_REQUIRED: false,
} as const;

export type ComplianceConfig = {
  operatorLicensed: boolean;
  approvedJurisdictionsConfigured: boolean;
  kycProviderConfigured: boolean;
  amlProviderConfigured: boolean;
  geolocationProviderConfigured: boolean;
  responsibleGamingConfigured: boolean;
  auditedGameProviderConfigured: boolean;
  custodyAndPaymentProvidersApproved: boolean;
  securityAuditCompleted: boolean;
};

export const complianceConfig: ComplianceConfig = {
  operatorLicensed: false,
  approvedJurisdictionsConfigured: false,
  kycProviderConfigured: false,
  amlProviderConfigured: false,
  geolocationProviderConfigured: false,
  responsibleGamingConfigured: true,
  auditedGameProviderConfigured: false,
  custodyAndPaymentProvidersApproved: false,
  securityAuditCompleted: false,
};

/** Real-money mode stays hard-disabled until every gate is satisfied. */
export const realMoneyAllowed = (c: ComplianceConfig = complianceConfig) =>
  Object.values(c).every(Boolean) && appConfig.REAL_MONEY_ENABLED;

/* -------------------------------------------------------------------------- */
/* VIP tiers                                                                   */
/* -------------------------------------------------------------------------- */

export interface VipTier {
  id: number;
  name: string;
  xp: number;
  color: string;
  image: string;
  cashback: string;
  multiplier: string;
  weeklyReward: number;
  benefits: string[];
}

export const vipTiers: VipTier[] = [
  { id: 1, name: 'Bronze', xp: 0, color: '#c98b5c', image: mediaAssets.vipTiers[0], cashback: '1%', multiplier: '1.0x', weeklyReward: 250, benefits: ['Daily demo credit drop', 'Standard mission set', 'Community leaderboard access'] },
  { id: 2, name: 'Silver', xp: 2500, color: '#c4cbd8', image: mediaAssets.vipTiers[1], cashback: '2%', multiplier: '1.1x', weeklyReward: 600, benefits: ['Larger daily credit drop', 'Weekly reload simulator', 'Priority support queue'] },
  { id: 3, name: 'Gold', xp: 8000, color: '#f5c451', image: mediaAssets.vipTiers[2], cashback: '3%', multiplier: '1.25x', weeklyReward: 1500, benefits: ['Gold avatar frame', 'Bonus mission slot', 'Tournament seed credits'] },
  { id: 4, name: 'Platinum', xp: 20000, color: '#a5b4fc', image: mediaAssets.vipTiers[3], cashback: '4%', multiplier: '1.4x', weeklyReward: 3500, benefits: ['Platinum lounge leaderboards', 'Double mission progress weekends', 'Early access to new simulators'] },
  { id: 5, name: 'Diamond', xp: 50000, color: '#7dd3fc', image: mediaAssets.vipTiers[4], cashback: '6%', multiplier: '1.6x', weeklyReward: 8000, benefits: ['Diamond chest each week', 'Custom display alias', 'Dedicated support contact'] },
  { id: 6, name: 'Solana Elite', xp: 120000, color: '#14f1d9', image: mediaAssets.vipTiers[5], cashback: '8%', multiplier: '2.0x', weeklyReward: 20000, benefits: ['Elite aura + animated frame', 'Invitational tournaments', 'Direct product feedback channel'] },
];

export const tierForXp = (xp: number) =>
  [...vipTiers].reverse().find((t) => xp >= t.xp) || vipTiers[0];

export const nextTierForXp = (xp: number) =>
  vipTiers.find((t) => t.xp > xp) || null;

/* -------------------------------------------------------------------------- */
/* Promotions                                                                  */
/* -------------------------------------------------------------------------- */

export interface Promotion {
  id: string;
  slug: string;
  title: string;
  short: string;
  full: string;
  terms: string[];
  image: string;
  reward: number;
  bonus?: number;
  type: 'welcome' | 'daily' | 'weekly' | 'cashback' | 'freespin' | 'tournament' | 'referral' | 'vip' | 'mission' | 'seasonal';
  endsInHours: number;
  requiresWallet?: boolean;
  minTier?: number;
}

export const promotions: Promotion[] = [
  { id: 'promo_1', slug: 'welcome-demo-package', title: 'Welcome Demo Package', short: '10,000 play credits + 500 bonus credits for every new simulator account.', full: 'Every new NovaVault simulator account is funded instantly with 10,000 play credits and 500 bonus credits so you can explore all six original games without limits. Credits carry no monetary value and cannot be redeemed.', terms: ['Available once per simulator account.', 'Bonus credits unlock after 20 settled rounds.', 'Play credits have no cash value and cannot be withdrawn.'], image: mediaAssets.promotions[0], reward: 10000, bonus: 500, type: 'welcome', endsInHours: 720 },
  { id: 'promo_2', slug: 'daily-credit-drop', title: 'Daily Credit Drop', short: 'Claim up to 10,000 credits every 24 hours from the cashier.', full: 'The daily drop refreshes every 24 hours. Choose a 1,000, 5,000 or 10,000 credit package in the cashier and the balance lands instantly with a ledger entry you can inspect.', terms: ['One claim per 24 hour window.', 'Timer starts at the moment of the last claim.', 'Credits are simulation-only.'], image: mediaAssets.promotions[1], reward: 10000, type: 'daily', endsInHours: 24 },
  { id: 'promo_3', slug: 'weekly-reload-simulator', title: 'Weekly Reload Simulator', short: 'Top up 7,500 credits every Monday and keep your session rolling.', full: 'A simulated reload that demonstrates how a licensed operator might structure a recurring deposit incentive. In this build the reload simply grants play credits.', terms: ['Resets every Monday 00:00 UTC.', 'Requires at least 25 settled rounds in the previous week.', 'No real-money deposit is involved.'], image: mediaAssets.promotions[2], reward: 7500, type: 'weekly', endsInHours: 96 },
  { id: 'promo_4', slug: 'cashback-simulator', title: 'Cashback Simulator', short: 'Recover a slice of net play-credit spend based on your VIP tier.', full: 'Cashback is calculated on simulated net spend across the previous seven days and scales from 1% at Bronze to 8% at Solana Elite. This models a compliant loyalty mechanic without encouraging loss chasing.', terms: ['Calculated on play credits only.', 'Paid as bonus credits.', 'Cashback never encourages additional wagering to unlock.'], image: mediaAssets.promotions[3], reward: 2500, type: 'cashback', endsInHours: 168, minTier: 2 },
  { id: 'promo_5', slug: 'free-spin-simulator', title: 'Free Round Simulator', short: '50 simulated free rounds across selected original games.', full: 'Fifty pre-funded rounds are added to your account and consumed automatically when you open an eligible original. Winnings are credited as bonus credits.', terms: ['Eligible on Phantom Dice, Turbo Mines and Solar Plinko.', 'Rounds expire after 7 days.', 'Simulation only.'], image: mediaAssets.promotions[0], reward: 1500, type: 'freespin', endsInHours: 168 },
  { id: 'promo_6', slug: 'weekend-tournament-entry', title: 'Weekend Tournament Entry', short: 'A free entry ticket into the weekend crash tournament.', full: 'Claim a complimentary entry into the weekend Nova Crash tournament. Scores are based on highest settled multiplier across qualifying rounds.', terms: ['One entry per account per weekend.', 'Prize pool is paid in simulated credits.', 'Leaderboard uses display aliases only.'], image: mediaAssets.promotions[1], reward: 1000, type: 'tournament', endsInHours: 48 },
  { id: 'promo_7', slug: 'refer-a-friend-demo', title: 'Refer a Friend (Demo)', short: 'Share your simulator link and both accounts receive 2,000 credits.', full: 'A demonstration referral flow. In this build the referral link generates a shareable URL and grants simulated credits to the referring account immediately.', terms: ['Self-referral is blocked.', 'Referral credits are simulation-only.', 'Abuse controls are modelled but not enforced against real users.'], image: mediaAssets.promotions[2], reward: 2000, type: 'referral', endsInHours: 720 },
  { id: 'promo_8', slug: 'vip-tier-reward', title: 'VIP Tier Reward', short: 'A weekly reward chest scaled to your current VIP tier.', full: 'Each VIP tier carries a weekly reward chest, from 250 credits at Bronze up to 20,000 at Solana Elite. Progress is earned through play activity and missions, never through losses.', terms: ['One chest per week per tier.', 'Tier is evaluated at claim time.', 'Progression is activity based.'], image: mediaAssets.promotions[3], reward: 250, type: 'vip', endsInHours: 168 },
  { id: 'promo_9', slug: 'mission-boost-weekend', title: 'Mission Boost Weekend', short: 'Double mission progress on every settled round this weekend.', full: 'Mission progress counts double from Friday to Sunday. A convenient way to finish weekly objectives and climb the VIP ladder without extending session length.', terms: ['Active Friday 00:00 UTC to Sunday 23:59 UTC.', 'Applies to daily and weekly missions.', 'Does not stack with tournament boosts.'], image: mediaAssets.promotions[0], reward: 0, type: 'mission', endsInHours: 72 },
  { id: 'promo_10', slug: 'devnet-explorer-bonus', title: 'Devnet Explorer Bonus', short: 'Connect a Solana Devnet wallet and unlock 3,000 credits.', full: 'Link a Devnet-capable wallet (or the built-in mock wallet) to receive an exploration bonus. No transaction is ever broadcast and no Mainnet activity is possible.', terms: ['Requires a connected wallet.', 'Devnet tokens have no monetary value.', 'One claim per account.'], image: mediaAssets.promotions[1], reward: 3000, type: 'seasonal', endsInHours: 336, requiresWallet: true },
];

/* -------------------------------------------------------------------------- */
/* Missions                                                                    */
/* -------------------------------------------------------------------------- */

export type MissionMetric =
  | 'rounds_played'
  | 'distinct_games'
  | 'roulette_rounds'
  | 'blackjack_wins'
  | 'crash_cashout_2x'
  | 'mines_safe_tiles'
  | 'daily_claim'
  | 'favorites_added'
  | 'fairness_verified'
  | 'wallet_connected'
  | 'plinko_drops'
  | 'dice_rounds';

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  metric: MissionMetric;
  target: number;
  reward: number;
  xp: number;
  cadence: 'daily' | 'weekly' | 'lifetime';
}

export const missionDefs: MissionDef[] = [
  { id: 'm_daily_1', title: 'Warm Up', description: 'Settle 5 rounds in any simulator game.', metric: 'rounds_played', target: 5, reward: 250, xp: 120, cadence: 'daily' },
  { id: 'm_daily_2', title: 'Collector', description: 'Claim your daily demo credit package.', metric: 'daily_claim', target: 1, reward: 150, xp: 80, cadence: 'daily' },
  { id: 'm_daily_3', title: 'Table Tour', description: 'Play 3 different games in one day.', metric: 'distinct_games', target: 3, reward: 400, xp: 200, cadence: 'daily' },
  { id: 'm_daily_4', title: 'Wheel Watcher', description: 'Complete 5 Orbit Roulette rounds.', metric: 'roulette_rounds', target: 5, reward: 350, xp: 160, cadence: 'daily' },
  { id: 'm_daily_5', title: 'Dice Driller', description: 'Roll 10 rounds of Phantom Dice.', metric: 'dice_rounds', target: 10, reward: 300, xp: 140, cadence: 'daily' },
  { id: 'm_weekly_1', title: 'Dealer Duel', description: 'Win 2 hands of Pixel Blackjack.', metric: 'blackjack_wins', target: 2, reward: 800, xp: 400, cadence: 'weekly' },
  { id: 'm_weekly_2', title: 'Crash Pilot', description: 'Cash out at 2.00x or higher on Nova Crash.', metric: 'crash_cashout_2x', target: 1, reward: 900, xp: 450, cadence: 'weekly' },
  { id: 'm_weekly_3', title: 'Field Surveyor', description: 'Reveal 10 safe tiles in Turbo Mines.', metric: 'mines_safe_tiles', target: 10, reward: 700, xp: 380, cadence: 'weekly' },
  { id: 'm_weekly_4', title: 'Chip Cascade', description: 'Drop 15 chips in Solar Plinko.', metric: 'plinko_drops', target: 15, reward: 650, xp: 340, cadence: 'weekly' },
  { id: 'm_weekly_5', title: 'Curator', description: 'Add 5 games to your favourites.', metric: 'favorites_added', target: 5, reward: 500, xp: 260, cadence: 'weekly' },
  { id: 'm_life_1', title: 'Fairness Inspector', description: 'Verify a game result in the fairness tool.', metric: 'fairness_verified', target: 1, reward: 1000, xp: 500, cadence: 'lifetime' },
  { id: 'm_life_2', title: 'Chain Linked', description: 'Connect a Solana Devnet or mock wallet.', metric: 'wallet_connected', target: 1, reward: 1200, xp: 600, cadence: 'lifetime' },
  { id: 'm_life_3', title: 'Century Club', description: 'Settle 100 rounds across the platform.', metric: 'rounds_played', target: 100, reward: 5000, xp: 2500, cadence: 'lifetime' },
  { id: 'm_life_4', title: 'Full Sweep', description: 'Play all six original simulators.', metric: 'distinct_games', target: 6, reward: 3000, xp: 1500, cadence: 'lifetime' },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  metric: MissionMetric;
  target: number;
  xp: number;
}

export const achievementDefs: AchievementDef[] = [
  { id: 'a1', title: 'First Spin', description: 'Settle your very first simulator round.', metric: 'rounds_played', target: 1, xp: 100 },
  { id: 'a2', title: 'Lucky Seven', description: 'Settle seven rounds in a single session.', metric: 'rounds_played', target: 7, xp: 200 },
  { id: 'a3', title: 'Blackjack Beginner', description: 'Win your first blackjack hand.', metric: 'blackjack_wins', target: 1, xp: 250 },
  { id: 'a4', title: 'Mines Explorer', description: 'Reveal 25 safe tiles overall.', metric: 'mines_safe_tiles', target: 25, xp: 300 },
  { id: 'a5', title: 'Crash Pilot', description: 'Bank a 2x or better crash cash-out.', metric: 'crash_cashout_2x', target: 1, xp: 300 },
  { id: 'a6', title: 'Wheel Veteran', description: 'Complete 25 roulette rounds.', metric: 'roulette_rounds', target: 25, xp: 350 },
  { id: 'a7', title: 'Fairness Inspector', description: 'Run a provably fair verification.', metric: 'fairness_verified', target: 1, xp: 400 },
  { id: 'a8', title: 'Chain Linked', description: 'Connect a wallet to the simulator.', metric: 'wallet_connected', target: 1, xp: 400 },
  { id: 'a9', title: 'Curator', description: 'Favourite 10 games.', metric: 'favorites_added', target: 10, xp: 250 },
  { id: 'a10', title: 'Marathon', description: 'Settle 250 rounds in total.', metric: 'rounds_played', target: 250, xp: 1200 },
];

/* -------------------------------------------------------------------------- */
/* Tournaments + leaderboards                                                  */
/* -------------------------------------------------------------------------- */

export interface Tournament {
  id: string;
  slug: string;
  name: string;
  game: string;
  image: string;
  prizePool: number;
  endsInHours: number;
  entrants: number;
  scoring: string;
  rules: string[];
}

export const tournaments: Tournament[] = [
  { id: 't1', slug: 'weekend-crash-cup', name: 'Weekend Crash Cup', game: 'Nova Crash', image: mediaAssets.promotions[0], prizePool: 250000, endsInHours: 42, entrants: 1284, scoring: 'Highest settled multiplier on a qualifying round.', rules: ['Minimum 100 credit stake per qualifying round.', 'Top 50 aliases share the simulated prize pool.', 'Prizes are paid in play credits only.'] },
  { id: 't2', slug: 'roulette-royale', name: 'Roulette Royale', game: 'Orbit Roulette', image: mediaAssets.promotions[1], prizePool: 120000, endsInHours: 90, entrants: 731, scoring: 'Total net credits won across all settled spins.', rules: ['European single-zero wheel only.', 'Auto-spin rounds count towards scoring.', 'Ties broken by earliest qualifying round.'] },
  { id: 't3', slug: 'mines-deep-dive', name: 'Mines Deep Dive', game: 'Turbo Mines', image: mediaAssets.promotions[2], prizePool: 80000, endsInHours: 18, entrants: 402, scoring: 'Longest safe-tile streak in a single game.', rules: ['Minimum 5 mines per qualifying game.', 'Cash-out required to lock a score.', 'One score submission per game.'] },
  { id: 't4', slug: 'blackjack-masters', name: 'Blackjack Masters', game: 'Pixel Blackjack', image: mediaAssets.promotions[3], prizePool: 150000, endsInHours: 156, entrants: 968, scoring: 'Total hands won minus hands lost.', rules: ['Six-deck shoe, dealer stands soft 17.', 'Splits count as separate hands.', 'Insurance results are excluded.'] },
  { id: 't5', slug: 'plinko-cascade-classic', name: 'Plinko Cascade Classic', game: 'Solar Plinko', image: mediaAssets.promotions[0], prizePool: 60000, endsInHours: 66, entrants: 289, scoring: 'Highest single-drop multiplier.', rules: ['16-row high risk board only.', 'Auto-drop rounds are eligible.', 'Simulated prize credits only.'] },
];

const aliases = ['NeonDrifter', 'SolStacker', 'VaultRunner', 'QuantumFox', 'ChipWizard', 'LunarByte', 'ValidatorVee', 'CrashCadet', 'MinesMaven', 'PixelParade', 'TurboTilde', 'OrbitOwl', 'GhostLedger', 'EmberNova', 'ZeroSlippage', 'AuroraApe', 'HashHarbor', 'RiftRoller', 'CoolDownKid', 'ByteBaron', 'PlinkoPilot', 'SilentShoe', 'DeltaDealer', 'MetaMuse', 'CipherSol', 'NovaNomad', 'TidalToken', 'GlyphGamer', 'PolarPot', 'EchoEdge', 'RapidRelay', 'StarStaker', 'FluxFolly', 'KenoKoi', 'BaccaraBee', 'SolarSprint', 'MintMirage', 'DriftDealer', 'ArcadeAtlas', 'PrismPunt', 'VoltVanta', 'SeedSeeker', 'RollRhythm', 'CryoChip', 'LatticeLuck', 'OmegaOrbit', 'PulseParity', 'TokenTango', 'WarpWager', 'ZenithZap'];

export interface LeaderboardRow {
  rank: number;
  alias: string;
  score: number;
  rounds: number;
  tier: string;
  favouriteGame: string;
}

export const leaderboardSeed: LeaderboardRow[] = aliases.map((alias, i) => ({
  rank: i + 1,
  alias,
  score: Math.round(482000 / (i + 1.35) + (50 - i) * 640),
  rounds: 1200 - i * 18 + ((i * 37) % 90),
  tier: vipTiers[Math.max(0, 5 - Math.floor(i / 9))].name,
  favouriteGame: ['Nova Crash', 'Orbit Roulette', 'Turbo Mines', 'Phantom Dice', 'Pixel Blackjack', 'Solar Plinko'][i % 6],
}));

/* -------------------------------------------------------------------------- */
/* Support content                                                             */
/* -------------------------------------------------------------------------- */

export interface FaqArticle {
  id: string;
  slug: string;
  category: string;
  question: string;
  answer: string;
}

export const faqArticles: FaqArticle[] = [
  { id: 'f1', slug: 'is-this-real-money-gambling', category: 'Account', question: 'Is NovaVault real-money gambling?', answer: 'No. NovaVault operates exclusively in simulation mode. Every balance on the platform is a play credit with no monetary value, no purchase path and no redemption path. Real-money functionality is gated behind a server-side compliance configuration that is disabled in this build and cannot be enabled from the interface.' },
  { id: 'f2', slug: 'what-are-play-credits', category: 'Demo credits', question: 'What are play credits and how do I get more?', answer: 'Play credits are the simulator currency. New accounts start with 10,000 play credits and 500 bonus credits. You can claim a further package every 24 hours from the Cashier, complete missions, climb VIP tiers or place in a tournament. Credits cannot be bought, sold or withdrawn.' },
  { id: 'f3', slug: 'solana-devnet-explained', category: 'Solana Devnet', question: 'Which Solana network does the app use?', answer: 'Devnet only. The RPC abstraction is hard-pinned to Devnet and the application refuses to initialise a Mainnet connection. Devnet SOL is a test token distributed by public faucets and carries no monetary value whatsoever.' },
  { id: 'f4', slug: 'connect-a-wallet', category: 'Solana Devnet', question: 'How do I connect a wallet?', answer: 'Open the wallet dialog from the header. You can connect the built-in mock simulator wallet instantly, or connect a Devnet-capable browser wallet such as Phantom, Solflare or Backpack. The app requests a plain message signature to prove address ownership. It never asks for a seed phrase or private key, and it never requests a value transfer.' },
  { id: 'f5', slug: 'provably-fair-how-it-works', category: 'Fairness', question: 'How does the provably fair simulator work?', answer: 'Before you play, the server commits to a secret seed by publishing its SHA-256 hash. Your client seed and an incrementing nonce are combined with the server seed through an HMAC to derive each outcome. After rotating the seed you can reveal it and re-derive every past result in the verification tool. This is an educational fairness demonstration, not a substitute for regulatory game certification.' },
  { id: 'f6', slug: 'game-outcomes-server-side', category: 'Games', question: 'Are game outcomes decided in my browser?', answer: 'No. Outcomes are derived from a seeded, server-committed sequence and settled against an append-only ledger. The browser renders the animation for a result it has been given; it never chooses the result or calculates the authoritative payout.' },
  { id: 'f7', slug: 'missions-and-progress', category: 'Games', question: 'How does mission progress work?', answer: 'Missions track metrics such as rounds settled, distinct games played, blackjack hands won and safe Mines tiles revealed. Progress updates automatically as rounds settle. Daily missions reset every 24 hours, weekly missions every seven days, and lifetime missions never reset.' },
  { id: 'f8', slug: 'promotion-eligibility', category: 'Promotions', question: 'Why can I not claim a promotion?', answer: 'Promotions carry eligibility rules: some require a connected wallet, some require a minimum VIP tier, and some are limited to one claim per period. The claim button explains which rule is blocking you, and the full terms are available on every promotion card.' },
  { id: 'f9', slug: 'vip-progression', category: 'VIP', question: 'How do I climb the VIP ladder?', answer: 'VIP XP is earned from play activity, completed missions and achievements. It is deliberately never tied to how much you lose. Each tier unlocks a larger weekly reward, a higher cashback simulation percentage and a mission multiplier.' },
  { id: 'f10', slug: 'responsible-play-controls', category: 'Responsible play', question: 'What responsible-play controls are available?', answer: 'You can set a session length limit, a daily and weekly play-credit spend limit, enable reality-check reminders at a chosen interval, start a cool-off period or trigger a self-exclusion simulation. Limits take effect immediately, and loosening a limit is intentionally never instant.' },
  { id: 'f11', slug: 'take-a-break', category: 'Responsible play', question: 'How do I take a break?', answer: 'Open Responsible Play from the account menu or the footer and choose Take a Break. You can pause simulator access for 1 hour, 24 hours, 7 days or 30 days. During a cool-off you can still read your history and account pages but you cannot open a game.' },
  { id: 'f12', slug: 'account-security', category: 'Security', question: 'How is my account protected?', answer: 'Sessions use HTTP-only cookies, all input is schema-validated, wallet challenges expire quickly and are single-use, and every balance change is written to an append-only ledger with an idempotency key. The platform never stores private keys, seed phrases or recovery data.' },
  { id: 'f13', slug: 'transaction-history', category: 'Account', question: 'Where can I see my transaction history?', answer: 'The Transactions page lists every ledger entry, filterable by type and downloadable as CSV. Each entry shows the amount, running balance, reference id and the game round that produced it where applicable.' },
  { id: 'f14', slug: 'reset-demo-account', category: 'Troubleshooting', question: 'Can I reset my simulator account?', answer: 'Yes. Profile > Preferences includes a Reset Demo Account action that clears balances, ledger history, mission progress and VIP XP, then re-funds the starting package. The action asks for confirmation because it cannot be undone.' },
  { id: 'f15', slug: 'game-will-not-load', category: 'Troubleshooting', question: 'A game will not load. What should I do?', answer: 'First check the status ribbon at the top of the page for an active cool-off or spend limit. If the game area shows an error state, use the Retry action; the round will not have been settled. If the problem persists, open a support ticket and include the request id shown in the error panel.' },
];

export const supportCategories = ['Account', 'Solana Devnet', 'Demo credits', 'Games', 'Fairness', 'Promotions', 'VIP', 'Responsible play', 'Security', 'Troubleshooting'];

/* -------------------------------------------------------------------------- */
/* Marketing copy                                                              */
/* -------------------------------------------------------------------------- */

export const heroSlides = [
  {
    eyebrow: 'Simulation environment · Play credits only',
    title: 'Experience the Next Generation of Casino Entertainment',
    body: 'Play premium casino simulations, connect a Solana Devnet wallet, complete missions and explore an immersive rewards ecosystem — without real-money wagering.',
    image: mediaAssets.heroes[0],
    primary: { label: 'Play Demo', to: '/casino' },
    secondary: { label: 'Connect Devnet Wallet', action: 'wallet' as const },
  },
  {
    eyebrow: 'Six original simulators',
    title: 'Roulette, Blackjack, Dice, Mines, Crash and Plinko',
    body: 'Every original is settled against a server-committed seed and written to an append-only credit ledger you can audit line by line.',
    image: mediaAssets.heroes[1],
    primary: { label: 'Browse the lobby', to: '/casino' },
    secondary: { label: 'How fairness works', to: '/fairness' },
  },
];

export const whyPlay = [
  { title: 'Server-settled outcomes', body: 'Rounds are derived from a committed seed sequence and settled server-side. The browser never decides a result.', icon: 'ShieldCheck' },
  { title: 'Auditable credit ledger', body: 'Every wager, payout, bonus and reward writes an append-only ledger entry with a reference you can export.', icon: 'ScrollText' },
  { title: 'Devnet-only wallets', body: 'Wallet linking proves address ownership with a signed message. Mainnet is structurally disabled.', icon: 'Wallet' },
  { title: 'Responsible by design', body: 'Session limits, spend caps, reality checks and cool-offs ship enabled, with no dark patterns anywhere.', icon: 'HeartHandshake' },
];

export const platformStats = [
  { label: 'Simulated players online', value: 12480, suffix: '' },
  { label: 'Rounds settled today', value: 486210, suffix: '' },
  { label: 'Original simulators', value: 6, suffix: '' },
  { label: 'Games in catalogue', value: 50, suffix: '' },
];
