import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Panel, Pill, SectionHeading, GhostButton } from '@/components/common/Ui';
import { appConfig, complianceConfig } from '@/data/content';
import { ShieldAlert, Check, X } from 'lucide-react';

const sections: Record<string, { title: string; intro: string; blocks: { heading: string; body: string }[] }> = {
  terms: {
    title: 'Terms of use',
    intro: 'NovaVault is a casino simulation platform. By using it you agree to the following terms, which are written for a demonstration environment.',
    blocks: [
      { heading: '1. Simulation only', body: 'The platform provides entertainment simulations using play credits. Play credits are not money, cannot be purchased, cannot be exchanged, and have no redemption value inside or outside the platform.' },
      { heading: '2. No real-money gambling', body: 'No feature of this build accepts a deposit of value, processes a payment, or pays a prize with monetary worth. Real-money functionality is gated behind a server-side compliance configuration that is disabled.' },
      { heading: '3. Solana Devnet', body: 'Any blockchain interaction is limited to Solana Devnet. Devnet tokens are freely distributed test assets with no monetary value. The application cannot construct or broadcast a Mainnet transaction.' },
      { heading: '4. Eligibility', body: 'The simulator is intended for adults. Even without real-money wagering, gambling-styled content is inappropriate for minors and should not be presented to them.' },
      { heading: '5. Acceptable use', body: 'Do not attempt to manipulate game state, replay settled rounds, script automated abuse of promotional flows, or circumvent responsible-play controls.' },
      { heading: '6. Availability', body: 'This is a demonstration build. Data may be reset, features may change, and no availability guarantee is offered.' },
      { heading: '7. Liability', body: 'The simulator is provided as-is without warranty. No financial loss can occur because no financial value is involved.' },
    ],
  },
  privacy: {
    title: 'Privacy notice',
    intro: 'This build stores your simulator state locally in your browser and sends only the data you explicitly submit.',
    blocks: [
      { heading: 'What is stored locally', body: 'Balances, ledger entries, round history, mission progress, preferences and responsible-play settings are persisted in your browser storage. Clearing site data resets the simulator.' },
      { heading: 'What is transmitted', body: 'Round outcome requests are sent to a serverless function that returns a seeded result. If you submit an email through a signup, support or account form, that contact detail is sent to the operator contact list.' },
      { heading: 'Wallet data', body: 'Only a public address is ever read. The platform never requests, receives or stores a private key, seed phrase or recovery phrase, and it never initiates a value transfer.' },
      { heading: 'Analytics', body: 'Analytics events are typed and exclude wallet addresses and identity data. Consent can be withdrawn at any time in profile preferences.' },
      { heading: 'Your controls', body: 'You can reset the demo account, disable analytics, switch on anonymous leaderboards and unsubscribe from product emails at any point.' },
    ],
  },
  'demo-disclosure': {
    title: 'Demo disclosure',
    intro: 'A plain-language statement of exactly what this platform is and is not.',
    blocks: [
      { heading: 'This is a simulator', body: 'NovaVault demonstrates the product surface of a modern crypto-native casino: lobby, originals, cashier, rewards, VIP, tournaments, fairness tooling, support and an operator console. Everything runs on play credits.' },
      { heading: 'No money moves', body: 'There is no deposit path, no purchase path, no withdrawal path and no redemption path. The withdrawal screen is a state-machine demonstration that never broadcasts a transaction.' },
      { heading: 'Devnet only', body: 'Wallet connectivity is limited to Solana Devnet and the built-in mock wallet. The configuration refuses Mainnet.' },
      { heading: 'What a real launch would need', body: 'Legal review, applicable gambling licences, approved jurisdictions, age verification, KYC, AML and sanctions screening, geolocation enforcement, self-exclusion registry checks, certified game providers, approved custody and payment partners, a full security audit, privacy review, tax reporting and incident-response planning.' },
    ],
  },
};

export const LegalPage: React.FC = () => {
  const { pathname } = useLocation();
  const key = pathname.replace('/', '') || 'terms';
  const content = sections[key] || sections.terms;
  const isDisclosure = key === 'demo-disclosure';

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <SectionHeading eyebrow="Legal & compliance" title={content.title} subtitle={content.intro} />

      <Panel className="p-6">
        <div className="space-y-6">
          {content.blocks.map((b) => (
            <div key={b.heading}>
              <h2 className="font-display text-lg font-semibold text-white">{b.heading}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{b.body}</p>
            </div>
          ))}
        </div>
      </Panel>

      {isDisclosure && (
        <>
          <Panel className="mt-6 p-6">
            <h2 className="font-display text-lg font-bold text-white">Environment configuration</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {Object.entries(appConfig).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2.5">
                  <span className="num text-xs text-slate-400">{k}</span>
                  <Pill tone={String(v) === 'false' ? 'red' : 'teal'}>{String(v)}</Pill>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="mt-4 p-6">
            <h2 className="font-display text-lg font-bold text-white">Compliance gate status</h2>
            <p className="mt-1 text-sm text-slate-400">Real-money mode stays disabled unless every condition below is true.</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {Object.entries(complianceConfig).map(([k, v]) => (
                <li key={k} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-black/25 px-3 py-2.5 text-xs">
                  <span className="num text-slate-400">{k}</span>
                  {v ? <Check className="h-4 w-4 text-[#32d583]" /> : <X className="h-4 w-4 text-[#f97066]" />}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#fdb022]/25 bg-[#fdb022]/[0.07] p-4 text-xs leading-relaxed text-[#fdd08a]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Attempting to set SOLANA_NETWORK=mainnet-beta or REAL_MONEY_ENABLED=true fails closed: the server refuses to boot
              real-money flows without a licensed-operator configuration and an explicit compliance approval flag.
            </div>
          </Panel>
        </>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/terms"><GhostButton>Terms</GhostButton></Link>
        <Link to="/privacy"><GhostButton>Privacy</GhostButton></Link>
        <Link to="/demo-disclosure"><GhostButton>Demo disclosure</GhostButton></Link>
        <Link to="/responsible-play"><GhostButton>Responsible play</GhostButton></Link>
      </div>
    </div>
  );
};

export default LegalPage;
