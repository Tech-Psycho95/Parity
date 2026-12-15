import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ListChecks, LineChart, ShieldCheck, Coins, Wallet } from 'lucide-react';
import { Badge, ParityCardMock } from '@/components/visuals';

export const metadata: Metadata = {
  title: 'Product',
  description:
    'What Parity actually does on Android: Markets list, asset detail with Parity card, liquidity and slippage, security info, and the Solana Mobile devnet Sign Trade Ticket.',
};

const FEATURES = [
  {
    icon: ListChecks,
    title: 'Markets',
    text: 'A curated list of tokenized xStocks on Solana (TSLAx, NVDAx, AAPLx, SPYx, QQQx). Each row shows the live token price, 24h change, liquidity grade and Parity badge, with search, pull-to-refresh and loading/error/offline states.',
  },
  {
    icon: LineChart,
    title: 'Asset detail — Parity card',
    text: 'Token price vs the Finnhub reference price, premium in bps, reference age in seconds, and the US market session (Regular / Pre / After / Closed). A deterministic summary line ties it together.',
  },
  {
    icon: Coins,
    title: 'Liquidity & slippage',
    text: 'Pool liquidity, 24h volume, an A–D liquidity grade, and estimated price impact for $100, $1,000 and $10,000 orders (S / (R + S), R = half of pool liquidity — a rough estimate; a live quote would be the source of truth).',
  },
  {
    icon: ShieldCheck,
    title: 'Security & pools',
    text: 'Mint and freeze authority status, top-10 holder share (via Solana RPC), and the top pools where the token trades, with per-pool liquidity and volume.',
  },
  {
    icon: Wallet,
    title: 'Solana Mobile integration',
    text: 'Connect any Mobile Wallet Adapter wallet and sign a Devnet Trade Ticket: a memo transaction recording ticker, token price, reference price, premium bps, session, timestamp and "Data: CoinGecko API". Haptic feedback and a Solscan link on success.',
  },
];

export default function ProductPage() {
  return (
    <div>
      <section className="border-b border-border bg-white">
        <div className="container-x py-20">
          <p className="eyebrow">Product</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Built for one question: what am I really paying?
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate">
            Parity is a native Android app (not a web view) that lists tokenized stocks on Solana and
            compares them with their real-world reference prices — with honest states when a
            comparison isn&apos;t meaningful.
          </p>
        </div>
      </section>

      {FEATURES.map((f, i) => (
        <section key={f.title} className={`border-b border-border ${i % 2 === 0 ? 'bg-ivory' : 'bg-white'}`}>
          <div className="container-x grid items-center gap-12 py-16 lg:grid-cols-2">
            <div className={i % 2 === 1 ? 'lg:order-2' : ''}>
              <f.icon size={24} className="text-cobalt" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">{f.title}</h2>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-slate">{f.text}</p>
            </div>
            <div className={`flex ${i % 2 === 1 ? 'lg:order-1 lg:justify-start' : 'lg:justify-end'} justify-center`}>
              {i === 0 ? (
                <div className="card w-full max-w-md p-5">
                  {[
                    { t: 'TSLAx', p: '$367.45', b: 'In line' as const },
                    { t: 'SPYx', p: '$700.61', b: 'Watch' as const },
                    { t: 'QQQx', p: '$633.90', b: 'In line' as const },
                  ].map((r) => (
                    <div key={r.t} className="flex items-center justify-between border-b border-border py-3 last:border-0">
                      <div>
                        <p className="text-sm font-bold text-ink">{r.t}</p>
                        <p className="text-xs text-slate">{r.p} · grade B</p>
                      </div>
                      <Badge kind={r.b} />
                    </div>
                  ))}
                  <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">Illustrative preview — not live data. Live: Data: CoinGecko API.</p>
                </div>
              ) : i === 1 ? (
                <ParityCardMock premium="+96 bps" badge="Watch" session="Regular" liq="B" />
              ) : i === 2 ? (
                <div className="card w-full max-w-md p-6">
                  {[
                    { o: '$100', i: '0.5 bps' },
                    { o: '$1,000', i: '5.0 bps' },
                    { o: '$10,000', i: '49.8 bps' },
                  ].map((r) => (
                    <div key={r.o} className="flex justify-between border-b border-border py-2.5 text-sm last:border-0">
                      <span className="text-slate">Est. impact at {r.o}</span>
                      <span className="font-semibold text-ink">{r.i}</span>
                    </div>
                  ))}
                  <p className="mt-3 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">Illustrative. Slippage estimate = S / (R + S), R = half of pool liquidity.</p>
                </div>
              ) : i === 3 ? (
                <div className="card w-full max-w-md p-6 text-sm">
                  <div className="flex justify-between py-1.5"><span className="text-slate">Mint authority</span><span className="font-medium text-ink">Present</span></div>
                  <div className="flex justify-between py-1.5"><span className="text-slate">Freeze authority</span><span className="font-medium text-ink">Present</span></div>
                  <div className="flex justify-between py-1.5"><span className="text-slate">Top-10 holders</span><span className="font-medium text-ink">Shown when RPC data available</span></div>
                  <div className="flex justify-between py-1.5"><span className="text-slate">Top pools</span><span className="font-medium text-ink">5 pools with liquidity</span></div>
                </div>
              ) : (
                <div className="card w-full max-w-md p-6">
                  <p className="text-sm font-bold text-ink">Sign Trade Ticket (devnet)</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate">
                    MWA wallet connect → memo transaction → wallet signature → Solscan link. Nothing is
                    broadcast; no swap is executed.
                  </p>
                  <Link href="/download" className="btn-primary mt-5 w-full">
                    Try it on Android <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      ))}

      <section className="bg-ink text-ivory">
        <div className="container-x flex flex-col items-center py-16 text-center">
          <h2 className="text-3xl font-bold tracking-tight">See it on your phone.</h2>
          <Link href="/download" className="btn-primary mt-6 !bg-lime !text-ink hover:!bg-[#d4f88a]">
            Get Parity <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
