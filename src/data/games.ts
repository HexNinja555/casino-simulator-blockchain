import { mediaAssets, allGameArt } from './media';

export type GameCategory =
  | 'originals'
  | 'slots'
  | 'table'
  | 'roulette'
  | 'blackjack'
  | 'baccarat'
  | 'dice'
  | 'mines'
  | 'crash'
  | 'plinko'
  | 'keno'
  | 'instant';

export type Volatility = 'Low' | 'Medium' | 'High';

export interface Game {
  id: string;
  slug: string;
  title: string;
  provider: string;
  category: GameCategory;
  categories: GameCategory[];
  image: string;
  rtp: number;
  volatility: Volatility;
  playable: boolean;
  engine?: 'roulette' | 'blackjack' | 'dice' | 'mines' | 'crash' | 'plinko';
  players: number;
  releasedDaysAgo: number;
  trendingScore: number;
  maxMultiplier: string;
  description: string;
  enabled: boolean;
}

export const providers = [
  'Vault Originals',
  'Neonwave Studios',
  'Orbital Gaming',
  'Cryptoforge Labs',
  'Aurora Interactive',
  'Pixel Foundry',
  'Midnight Works',
  'Quantum Play',
];

export const categoryLabels: Record<GameCategory, string> = {
  originals: 'Originals',
  slots: 'Slots',
  table: 'Table Games',
  roulette: 'Roulette',
  blackjack: 'Blackjack',
  baccarat: 'Baccarat',
  dice: 'Dice',
  mines: 'Mines',
  crash: 'Crash',
  plinko: 'Plinko',
  keno: 'Keno',
  instant: 'Instant Win',
};

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

interface Seed {
  title: string;
  provider: string;
  category: GameCategory;
  extra?: GameCategory[];
  image: string;
  rtp: number;
  vol: Volatility;
  engine?: Game['engine'];
  players: number;
  days: number;
  max: string;
  description: string;
}

const seeds: Seed[] = [
  // ---- Playable originals -------------------------------------------------
  {
    title: 'Orbit Roulette', provider: 'Vault Originals', category: 'originals', extra: ['roulette', 'table'],
    image: mediaAssets.tables[0], rtp: 97.3, vol: 'Medium', engine: 'roulette', players: 1842, days: 4, max: '36x',
    description: 'A single-zero European wheel rebuilt for the simulator era. Place inside and outside bets, watch the orbital wheel spin, and settle every round against a server-generated outcome.',
  },
  {
    title: 'Pixel Blackjack', provider: 'Vault Originals', category: 'originals', extra: ['blackjack', 'table'],
    image: mediaAssets.tables[1], rtp: 99.5, vol: 'Low', engine: 'blackjack', players: 1204, days: 9, max: '3:2',
    description: 'Six-deck shoe, dealer stands on soft 17, blackjack pays 3:2. Double, split and take insurance with a fully server-authoritative shoe.',
  },
  {
    title: 'Phantom Dice', provider: 'Vault Originals', category: 'originals', extra: ['dice'],
    image: mediaAssets.originals[2], rtp: 99.0, vol: 'Medium', engine: 'dice', players: 2310, days: 2, max: '9900x',
    description: 'Slide the target, choose roll-over or roll-under and fire off instant rounds. Auto-bet with stop-on-profit and stop-on-loss guards built in.',
  },
  {
    title: 'Turbo Mines', provider: 'Vault Originals', category: 'originals', extra: ['mines'],
    image: mediaAssets.originals[1], rtp: 99.0, vol: 'High', engine: 'mines', players: 1677, days: 6, max: '24000x',
    description: 'A 5x5 field, 1 to 24 hidden mines and a multiplier that climbs with every safe tile. Cash out before the field bites back.',
  },
  {
    title: 'Nova Crash', provider: 'Vault Originals', category: 'originals', extra: ['crash'],
    image: mediaAssets.originals[0], rtp: 99.0, vol: 'High', engine: 'crash', players: 4021, days: 1, max: '1000x',
    description: 'The multiplier climbs, the ship accelerates and the round can end at any moment. Manual or automatic cash-out, with a live simulated player feed.',
  },
  {
    title: 'Solar Plinko', provider: 'Vault Originals', category: 'originals', extra: ['plinko'],
    image: mediaAssets.originals[3], rtp: 99.0, vol: 'Medium', engine: 'plinko', players: 1388, days: 3, max: '1000x',
    description: 'Drop chips through a neon peg field across 8, 12 or 16 rows and three risk profiles. Every landing slot is resolved server-side.',
  },
  // ---- Showcase catalogue -------------------------------------------------
  { title: 'Neon Reels', provider: 'Neonwave Studios', category: 'slots', image: mediaAssets.slots[0], rtp: 96.4, vol: 'Medium', players: 932, days: 12, max: '5000x', description: 'Five reels of chrome and neon with cascading wins and a rising streak meter.' },
  { title: 'Solana Rush', provider: 'Orbital Gaming', category: 'slots', image: mediaAssets.slots[1], rtp: 96.8, vol: 'High', players: 1520, days: 5, max: '12000x', description: 'A high-velocity validator run with expanding wilds and turbo free rounds.' },
  { title: 'Moon Vault', provider: 'Cryptoforge Labs', category: 'slots', image: mediaAssets.slots[2], rtp: 95.9, vol: 'High', players: 811, days: 21, max: '8000x', description: 'Crack the lunar vault: every locked symbol upgrades the vault meter.' },
  { title: 'Cyber Pharaoh', provider: 'Aurora Interactive', category: 'slots', image: mediaAssets.adventure[0], rtp: 96.1, vol: 'Medium', players: 654, days: 34, max: '6000x', description: 'A circuit-etched dynasty where scarab scatters unlock the tomb bonus.' },
  { title: 'Emerald Odyssey', provider: 'Pixel Foundry', category: 'slots', image: mediaAssets.adventure[1], rtp: 96.6, vol: 'Medium', players: 703, days: 40, max: '4200x', description: 'Sail an emerald sea collecting gem clusters and tide multipliers.' },
  { title: 'Cosmic Fruits', provider: 'Neonwave Studios', category: 'slots', image: mediaAssets.slots[3], rtp: 96.2, vol: 'Low', players: 1180, days: 15, max: '2500x', description: 'Classic fruit symbols reimagined as glowing orbital bodies.' },
  { title: 'Dragon Circuit', provider: 'Quantum Play', category: 'slots', image: mediaAssets.adventure[2], rtp: 96.9, vol: 'High', players: 1345, days: 7, max: '15000x', description: 'A synth-dragon guards the megaways grid with fire-linked respins.' },
  { title: 'Crystal Towers', provider: 'Midnight Works', category: 'slots', image: mediaAssets.adventure[3], rtp: 95.7, vol: 'High', players: 498, days: 52, max: '9000x', description: 'Stack crystal towers to unlock ascending multiplier floors.' },
  { title: 'Meme Meteor', provider: 'Cryptoforge Labs', category: 'slots', image: mediaAssets.slots[4], rtp: 96.0, vol: 'High', players: 2087, days: 3, max: '10000x', description: 'A meteor shower of internet culture with random rocket multipliers.' },
  { title: 'Treasure Grid', provider: 'Pixel Foundry', category: 'slots', image: mediaAssets.adventure[4], rtp: 96.3, vol: 'Medium', players: 561, days: 28, max: '3300x', description: 'A 7x7 cluster grid where chests upgrade into progressive prizes.' },
  { title: 'Solana Safari', provider: 'Aurora Interactive', category: 'slots', image: mediaAssets.adventure[5], rtp: 96.5, vol: 'Medium', players: 742, days: 18, max: '5400x', description: 'Track neon wildlife across a synthetic savannah for stacked wins.' },
  { title: 'Electric Fortune', provider: 'Neonwave Studios', category: 'slots', image: mediaAssets.slots[5], rtp: 96.7, vol: 'Medium', players: 889, days: 11, max: '7000x', description: 'A charged fortune wheel bonus sits above every base-game spin.' },
  { title: 'Mystic Multipliers', provider: 'Quantum Play', category: 'slots', image: mediaAssets.slots[2], rtp: 95.8, vol: 'High', players: 402, days: 61, max: '11000x', description: 'Runic multipliers merge on every collapse for compounding payouts.' },
  { title: 'Galactic Wheel', provider: 'Orbital Gaming', category: 'table', extra: ['instant'], image: mediaAssets.tables[2], rtp: 96.0, vol: 'Medium', players: 1023, days: 8, max: '160x', description: 'A money-wheel style instant round with segment boosters.' },
  { title: 'Midnight Baccarat', provider: 'Midnight Works', category: 'table', extra: ['baccarat'], image: mediaAssets.tables[3], rtp: 98.9, vol: 'Low', players: 613, days: 25, max: '9:1', description: 'Punto banco with squeeze animations and a clean side-bet board.' },
  { title: 'Quantum Keno', provider: 'Quantum Play', category: 'table', extra: ['keno', 'instant'], image: mediaAssets.tables[4], rtp: 97.1, vol: 'Medium', players: 388, days: 30, max: '1000x', description: 'Pick up to ten numbers and watch the quantum draw resolve instantly.' },
  { title: 'Neon Limbo', provider: 'Vault Originals', category: 'originals', extra: ['instant'], image: mediaAssets.originals[4], rtp: 99.0, vol: 'High', players: 1266, days: 5, max: '1000000x', description: 'Set a target multiplier and see whether the round clears the bar.' },
  { title: 'Lucky Validators', provider: 'Cryptoforge Labs', category: 'instant', image: mediaAssets.originals[5], rtp: 96.5, vol: 'Low', players: 505, days: 14, max: '800x', description: 'Stake a validator set and collect rewards on every confirmed block.' },
  { title: 'Turbo Baccarat Live', provider: 'Aurora Interactive', category: 'table', extra: ['baccarat'], image: mediaAssets.tables[5], rtp: 98.7, vol: 'Low', players: 977, days: 19, max: '9:1', description: 'Simulated live-dealer baccarat with 12-second betting windows.' },
  { title: 'Roulette Prestige', provider: 'Orbital Gaming', category: 'table', extra: ['roulette'], image: mediaAssets.tables[0], rtp: 97.3, vol: 'Medium', players: 1141, days: 22, max: '36x', description: 'A simulated live European table with racetrack and neighbour bets.' },
  { title: 'Blackjack Vault VIP', provider: 'Midnight Works', category: 'table', extra: ['blackjack'], image: mediaAssets.tables[1], rtp: 99.4, vol: 'Low', players: 430, days: 44, max: '3:2', description: 'Higher-limit simulated blackjack with a dedicated dealer stream.' },
  { title: 'Dice Duel', provider: 'Pixel Foundry', category: 'dice', image: mediaAssets.originals[2], rtp: 98.5, vol: 'Medium', players: 690, days: 16, max: '500x', description: 'Head-to-head dice against a simulated opponent with best-of rounds.' },
  { title: 'Mines Deep Core', provider: 'Cryptoforge Labs', category: 'mines', image: mediaAssets.originals[1], rtp: 98.8, vol: 'High', players: 356, days: 26, max: '5000x', description: 'A deeper 6x6 excavation field with layered multiplier tiers.' },
  { title: 'Crash Horizon', provider: 'Orbital Gaming', category: 'crash', image: mediaAssets.originals[0], rtp: 98.9, vol: 'High', players: 1503, days: 10, max: '2000x', description: 'A long-form crash variant with slow curves and dual cash-out lanes.' },
  { title: 'Plinko Cascade', provider: 'Neonwave Studios', category: 'plinko', image: mediaAssets.originals[3], rtp: 98.7, vol: 'Medium', players: 812, days: 13, max: '420x', description: 'Rapid multi-ball plinko with cascading bonus rows.' },
  { title: 'Keno Nebula', provider: 'Quantum Play', category: 'keno', image: mediaAssets.tables[4], rtp: 96.8, vol: 'High', players: 244, days: 37, max: '2200x', description: 'A 20-of-80 draw painted across a nebula board.' },
  { title: 'Instant Vault Break', provider: 'Aurora Interactive', category: 'instant', image: mediaAssets.adventure[3], rtp: 96.2, vol: 'Medium', players: 601, days: 20, max: '1500x', description: 'Scratch three vault doors for an immediate simulated payout.' },
  { title: 'Neon Reels Megaways', provider: 'Neonwave Studios', category: 'slots', image: mediaAssets.slots[0], rtp: 96.4, vol: 'High', players: 1301, days: 6, max: '20000x', description: 'The Neon Reels universe expanded across 117,649 ways to win.' },
  { title: 'Moon Vault II', provider: 'Cryptoforge Labs', category: 'slots', image: mediaAssets.slots[2], rtp: 96.1, vol: 'High', players: 999, days: 2, max: '14000x', description: 'The sequel adds orbital hold-and-win rounds to the lunar vault.' },
  { title: 'Cosmic Fruits Deluxe', provider: 'Neonwave Studios', category: 'slots', image: mediaAssets.slots[3], rtp: 96.5, vol: 'Low', players: 470, days: 48, max: '3000x', description: 'A polished remaster with a doubled bonus-buy meter.' },
  { title: 'Pharaoh Circuit Live', provider: 'Aurora Interactive', category: 'table', image: mediaAssets.adventure[0], rtp: 97.0, vol: 'Medium', players: 358, days: 33, max: '120x', description: 'Simulated live game show hosted inside a circuit-lit tomb.' },
  { title: 'Emerald Roulette', provider: 'Pixel Foundry', category: 'roulette', extra: ['table'], image: mediaAssets.tables[2], rtp: 97.3, vol: 'Medium', players: 528, days: 29, max: '36x', description: 'European roulette with an emerald racetrack and hot-number panel.' },
  { title: 'Dragon Baccarat', provider: 'Quantum Play', category: 'baccarat', extra: ['table'], image: mediaAssets.tables[3], rtp: 98.8, vol: 'Low', players: 287, days: 41, max: '40:1', description: 'Baccarat with dragon bonus side bets and streak roadmaps.' },
  { title: 'Solar Limbo', provider: 'Vault Originals', category: 'originals', extra: ['instant'], image: mediaAssets.originals[4], rtp: 99.0, vol: 'High', players: 733, days: 9, max: '500000x', description: 'Limbo tuned for solar-flare volatility and rapid auto rounds.' },
  { title: 'Validator Wheel', provider: 'Cryptoforge Labs', category: 'instant', image: mediaAssets.originals[5], rtp: 96.4, vol: 'Medium', players: 412, days: 17, max: '250x', description: 'Spin the validator wheel for staking-themed instant rewards.' },
  { title: 'Crystal Mines', provider: 'Midnight Works', category: 'mines', image: mediaAssets.adventure[3], rtp: 98.6, vol: 'High', players: 322, days: 24, max: '4000x', description: 'Mines with crystal reveals that can freeze a single mine per round.' },
  { title: 'Nova Dice', provider: 'Vault Originals', category: 'dice', image: mediaAssets.originals[2], rtp: 99.0, vol: 'Medium', players: 861, days: 7, max: '9900x', description: 'A stripped-back dice board tuned for fast keyboard play.' },
  { title: 'Turbo Plinko 16', provider: 'Neonwave Studios', category: 'plinko', image: mediaAssets.originals[3], rtp: 98.8, vol: 'High', players: 645, days: 11, max: '1000x', description: 'Sixteen-row high-risk plinko with edge-slot jackpots.' },
  { title: 'Galactic Blackjack', provider: 'Orbital Gaming', category: 'blackjack', extra: ['table'], image: mediaAssets.tables[1], rtp: 99.5, vol: 'Low', players: 519, days: 23, max: '3:2', description: 'Blackjack aboard an orbital station with a four-seat table.' },
  { title: 'Midnight Keno', provider: 'Midnight Works', category: 'keno', image: mediaAssets.tables[4], rtp: 96.9, vol: 'Medium', players: 198, days: 55, max: '1800x', description: 'Late-night keno with a slow-burn progressive board.' },
  { title: 'Phantom Crash', provider: 'Vault Originals', category: 'crash', image: mediaAssets.originals[0], rtp: 99.0, vol: 'High', players: 1720, days: 4, max: '3000x', description: 'Crash with a phantom lane that hides the curve until cash-out.' },
  { title: 'Fortune Cascade', provider: 'Pixel Foundry', category: 'slots', image: mediaAssets.slots[5], rtp: 96.2, vol: 'Medium', players: 604, days: 31, max: '6600x', description: 'Cascading fortune symbols with a rising win-streak multiplier.' },
  { title: 'Quantum Roulette Live', provider: 'Quantum Play', category: 'roulette', extra: ['table'], image: mediaAssets.tables[0], rtp: 97.1, vol: 'High', players: 1092, days: 14, max: '500x', description: 'Simulated live roulette where random numbers gain boosted payouts.' },
  { title: 'Aurora Instant Win', provider: 'Aurora Interactive', category: 'instant', image: mediaAssets.adventure[1], rtp: 96.0, vol: 'Low', players: 377, days: 38, max: '900x', description: 'Reveal aurora bands for an immediate simulated credit prize.' },
  { title: 'Solana Rush Turbo', provider: 'Orbital Gaming', category: 'slots', image: mediaAssets.slots[1], rtp: 96.8, vol: 'High', players: 1408, days: 1, max: '18000x', description: 'The turbo edition compresses every spin into a half-second burst.' },
  { title: 'Treasure Grid Gold', provider: 'Pixel Foundry', category: 'slots', image: mediaAssets.adventure[4], rtp: 96.4, vol: 'High', players: 566, days: 27, max: '8800x', description: 'Gold-tier chests replace low symbols during the bonus grid.' },
];

export const games: Game[] = seeds.map((s, i) => ({
  id: `game_${String(i + 1).padStart(3, '0')}`,
  slug: slug(s.title),
  title: s.title,
  provider: s.provider,
  category: s.category,
  categories: [s.category, ...(s.extra || [])],
  image: s.image || allGameArt[i % allGameArt.length],
  rtp: s.rtp,
  volatility: s.vol,
  playable: Boolean(s.engine),
  engine: s.engine,
  players: s.players,
  releasedDaysAgo: s.days,
  trendingScore: s.players + (60 - Math.min(s.days, 60)) * 12,
  maxMultiplier: s.max,
  description: s.description,
  enabled: true,
}));

export const getGame = (slugOrId: string) =>
  games.find((g) => g.slug === slugOrId || g.id === slugOrId);

export const playableGames = games.filter((g) => g.playable);

export const lobbyTabs: { key: string; label: string; filter: (g: Game) => boolean }[] = [
  { key: 'featured', label: 'Featured', filter: (g) => g.trendingScore > 1200 },
  { key: 'trending', label: 'Trending', filter: (g) => g.trendingScore > 1500 },
  { key: 'originals', label: 'Originals', filter: (g) => g.categories.includes('originals') },
  { key: 'slots', label: 'Slots', filter: (g) => g.categories.includes('slots') },
  { key: 'table', label: 'Table Games', filter: (g) => g.categories.includes('table') },
  { key: 'roulette', label: 'Roulette', filter: (g) => g.categories.includes('roulette') },
  { key: 'blackjack', label: 'Blackjack', filter: (g) => g.categories.includes('blackjack') },
  { key: 'baccarat', label: 'Baccarat', filter: (g) => g.categories.includes('baccarat') },
  { key: 'dice', label: 'Dice', filter: (g) => g.categories.includes('dice') },
  { key: 'mines', label: 'Mines', filter: (g) => g.categories.includes('mines') },
  { key: 'crash', label: 'Crash', filter: (g) => g.categories.includes('crash') },
  { key: 'plinko', label: 'Plinko', filter: (g) => g.categories.includes('plinko') },
  { key: 'keno', label: 'Keno', filter: (g) => g.categories.includes('keno') },
  { key: 'instant', label: 'Instant Win', filter: (g) => g.categories.includes('instant') },
  { key: 'new', label: 'New', filter: (g) => g.releasedDaysAgo <= 10 },
];
