import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCasino } from '@/contexts/CasinoContext';
import { Panel, Pill, PrimaryButton, GhostButton, SectionHeading } from '@/components/common/Ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { sha256, hmacHex, floatsFromHex, minesMultiplier } from '@/lib/fairness';
import { ensureSession, rotateSession } from '@/lib/engine';
import { ShieldCheck, RefreshCcw, Copy } from 'lucide-react';
import { toast } from 'sonner';

const steps = [
  'The server generates a secret seed for your session.',
  'It publishes the SHA-256 hash of that seed as a commitment before you play.',
  'You supply or accept a client seed.',
  'Every round increments a nonce.',
  'The outcome is HMAC-SHA256(server seed, client seed : nonce), mapped into the game space.',
  'Rotating the seed reveals the old server seed so you can re-derive every past round.',
];

export const FairnessPage: React.FC = () => {
  const { pathname } = useLocation();
  const { clientSeed, setClientSeed, trackMetric, nonce } = useCasino();
  const [commitment, setCommitment] = useState('');
  const [revealed, setRevealed] = useState<string | null>(null);
  const [seedInput, setSeedInput] = useState(clientSeed);

  // verification tool
  const [vServer, setVServer] = useState('');
  const [vClient, setVClient] = useState(clientSeed);
  const [vNonce, setVNonce] = useState(1);
  const [vGame, setVGame] = useState('dice');
  const [vResult, setVResult] = useState<string | null>(null);

  React.useEffect(() => { ensureSession().then((s) => setCommitment(s.serverSeedHash)); }, []);

  const rotate = async () => {
    const { revealedSeed, next } = await rotateSession();
    setRevealed(revealedSeed);
    setCommitment(next.serverSeedHash);
    toast.success('Seed rotated', { description: 'The previous server seed is now revealed for verification.' });
  };

  const verify = async () => {
    if (!vServer.trim()) { toast.error('Enter a server seed', { description: 'Rotate your seed above to reveal one.' }); return; }
    const digest = await hmacHex(vServer.trim(), `${vClient}:${vNonce}:0`);
    const [f] = floatsFromHex(digest, 1);
    let out = '';
    switch (vGame) {
      case 'dice': out = `Roll ${(Math.round(f * 10000) / 100).toFixed(2)}`; break;
      case 'roulette': out = `Number ${Math.floor(f * 37)}`; break;
      case 'crash': out = `Crash point ${Math.min(1000, Math.floor((0.99 / Math.max(1e-9, 1 - f)) * 100) / 100).toFixed(2)}x`; break;
      case 'plinko': out = `First step ${f < 0.5 ? 'left' : 'right'} (path derived from the full digest)`; break;
      case 'mines': out = `First mine index ${Math.floor(f * 25)} · 3-mine ladder starts at ${minesMultiplier(3, 1).toFixed(2)}x`; break;
      default: out = `Digest float ${f.toFixed(8)}`;
    }
    setVResult(`${out}\nHMAC digest: ${digest.slice(0, 48)}…`);
    trackMetric('fairness_verified');
    toast.success('Result derived', { description: 'Compare it with the outcome recorded in your history.' });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <SectionHeading eyebrow="Transparency" title="Provably fair simulator"
        subtitle="An educational commitment-and-reveal scheme. It demonstrates verifiable randomness but is not a substitute for regulatory game certification." />

      <Tabs defaultValue={pathname.includes('verify') ? 'verify' : 'how'}>
        <TabsList className="mb-6 grid w-full max-w-md grid-cols-2 bg-white/[0.04]">
          <TabsTrigger value="how" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">How it works</TabsTrigger>
          <TabsTrigger value="verify" className="data-[state=active]:bg-[#8b5cf6] data-[state=active]:text-white">Verify a result</TabsTrigger>
        </TabsList>

        <TabsContent value="how">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel className="p-5">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white"><ShieldCheck className="h-5 w-5 text-[#32d583]" /> The scheme</h3>
              <ol className="mt-4 space-y-3">
                {steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-sm text-slate-300">
                    <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#8b5cf6]/20 text-xs font-bold text-[#c4b5fd]">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </Panel>

            <div className="space-y-4">
              <Panel className="p-5">
                <p className="text-xs uppercase tracking-wider text-slate-500">Active server seed commitment</p>
                <p className="num mt-2 break-all text-sm text-[#14f1d9]">{commitment || 'loading…'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <GhostButton className="py-2 text-xs" onClick={() => { navigator.clipboard?.writeText(commitment); toast.success('Commitment copied'); }}><Copy className="h-3.5 w-3.5" /> Copy</GhostButton>
                  <GhostButton className="py-2 text-xs" onClick={rotate}><RefreshCcw className="h-3.5 w-3.5" /> Rotate & reveal</GhostButton>
                </div>
                {revealed && (
                  <div className="mt-3 rounded-xl border border-[#32d583]/25 bg-[#32d583]/[0.06] p-3">
                    <p className="text-xs font-semibold text-[#8ee9bb]">Revealed previous server seed</p>
                    <p className="num mt-1 break-all text-[11px] text-slate-300">{revealed}</p>
                    <button className="mt-2 text-xs text-[#14f1d9] underline" onClick={async () => toast.success('Hash check', { description: (await sha256(revealed)).slice(0, 24) + '…' })}>
                      Re-hash to confirm it matches the old commitment
                    </button>
                  </div>
                )}
              </Panel>

              <Panel className="p-5">
                <label htmlFor="cseed" className="text-xs uppercase tracking-wider text-slate-500">Your client seed</label>
                <div className="mt-2 flex gap-2">
                  <input id="cseed" value={seedInput} onChange={(e) => setSeedInput(e.target.value)}
                    className="num flex-1 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
                  <PrimaryButton className="px-4 py-2 text-xs" onClick={() => { setClientSeed(seedInput); toast.success('Client seed updated'); }}>Save</PrimaryButton>
                </div>
                <p className="num mt-2 text-xs text-slate-500">Current nonce: {nonce}</p>
              </Panel>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="verify">
          <Panel className="p-5">
            <h3 className="font-display text-lg font-bold text-white">Verification tool</h3>
            <p className="mt-1 text-sm text-slate-400">Paste a revealed server seed with the client seed and nonce from your history to re-derive the outcome.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="vs" className="mb-1.5 block text-xs text-slate-400">Server seed (revealed)</label>
                <input id="vs" value={vServer} onChange={(e) => setVServer(e.target.value)} placeholder="Rotate your seed on the previous tab to reveal one"
                  className="num w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-[#8b5cf6]" />
              </div>
              <div>
                <label htmlFor="vc" className="mb-1.5 block text-xs text-slate-400">Client seed</label>
                <input id="vc" value={vClient} onChange={(e) => setVClient(e.target.value)}
                  className="num w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
              </div>
              <div>
                <label htmlFor="vn" className="mb-1.5 block text-xs text-slate-400">Nonce</label>
                <input id="vn" type="number" value={vNonce} onChange={(e) => setVNonce(Number(e.target.value))}
                  className="num w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-[#8b5cf6]" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="vg" className="mb-1.5 block text-xs text-slate-400">Game</label>
                <select id="vg" value={vGame} onChange={(e) => setVGame(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-[#8b5cf6]">
                  <option value="dice">Phantom Dice</option><option value="roulette">Orbit Roulette</option>
                  <option value="crash">Nova Crash</option><option value="plinko">Solar Plinko</option><option value="mines">Turbo Mines</option>
                </select>
              </div>
            </div>
            <PrimaryButton className="mt-4" onClick={verify}>Derive result</PrimaryButton>
            {vResult && (
              <pre className="num mt-4 whitespace-pre-wrap rounded-xl border border-[#14f1d9]/25 bg-[#14f1d9]/[0.06] p-4 text-sm text-[#8ff3e6]">{vResult}</pre>
            )}
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              This fairness system is part of a play-credit simulator. It demonstrates verifiable randomness for education and
              does not replace independent RNG certification, which a licensed operator would obtain from an accredited test house.
            </p>
            <Pill tone="teal" className="mt-3">Completing a verification unlocks the Fairness Inspector mission</Pill>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FairnessPage;
