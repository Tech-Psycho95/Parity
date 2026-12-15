import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge, SessionChip } from '@/components/visuals';

export const metadata: Metadata = {
  title: 'How it works',
  description:
    'Five steps from a 24/7 token market to an honest comparison: token price, reference price, premium or discount — or Not comparable when the market is closed.',
};

const STEPS = [
  { n: '01', title: 'A tokenized stock trades on a crypto market', text: 'xStocks on Solana trade around the clock, every day — including nights, weekends and holidays when the underlying stock market is shut.' },
  { n: '02', title: 'Parity gets the token market data', text: 'Through the Cloudflare Worker proxy, the app reads the CoinGecko onchain API (network: solana): price, 24h change, pool liquidity, volume and top pools.' },
  { n: '03', title: 'Parity gets the reference equity price', text: 'The real-world price of the underlying stock or ETF comes from a Finnhub quote, including the time it was published.' },
  { n: '04', title: 'Parity compares the two', text: 'premium (bps) = (token price − reference price) / reference price × 10,000. Badge: In line < 50 bps, Watch 50–150, Dislocated > 150.' },
  { n: '05', title: '…or says “Not comparable”', text: 'If the US market is Closed (or a holiday) or the reference is older than 10 minutes, the premium would be misleading — so Parity shows Not comparable instead.' },
];

export default function HowItWorksPage() {
  return (
    <div>
      <section className="border-b border-border bg-white">
        <div className="container-x py-20">
          <p className="eyebrow">How it works</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            From a 24/7 token price to an honest comparison.
          </h1>
        </div>
      </section>

      <section className="border-b border-border bg-ivory">
        <div className="container-x py-16">
          <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card p-6">
                <p className="text-xs font-bold tracking-[0.2em] text-cobalt">{s.n}</p>
                <p className="mt-3 text-base font-bold text-ink">{s.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate">{s.text}</p>
              </li>
            ))}
            <li className="card flex flex-col justify-center bg-ink p-6 text-ivory">
              <p className="text-base font-bold">Plus: liquidity grade and slippage estimates.</p>
              <p className="mt-2 text-sm text-ivory/70">
                A–D grade from estimated impact at $10k / $1k; per-order impact ≈ S / (R + S) with
                R = half of pool liquidity.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Diagrams */}
      <section className="border-b border-border bg-white">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2">
          <div className="card p-6">
            <p className="text-sm font-bold text-ink">Premium vs reference (market open)</p>
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate"><span>Reference price</span><span>$366.24</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-ivory"><div className="h-2.5 w-2/3 rounded-full bg-slate" /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate"><span>Token price</span><span>$367.45</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-ivory"><div className="h-2.5 w-[68%] rounded-full bg-cobalt" /></div>
              </div>
              <Badge kind="In line" /> <span className="ml-2 text-xs font-semibold text-ink">+33 bps premium</span>
            </div>
            <p className="mt-4 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">Illustrative values, not live market data.</p>
          </div>

          <div className="card p-6">
            <p className="text-sm font-bold text-ink">Discount (negative premium)</p>
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate"><span>Reference price</span><span>$495.00</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-ivory"><div className="h-2.5 w-3/4 rounded-full bg-slate" /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate"><span>Token price</span><span>$487.65</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-ivory"><div className="h-2.5 w-[72%] rounded-full bg-cobalt" /></div>
              </div>
              <Badge kind="In line" /> <span className="ml-2 text-xs font-semibold text-ok">−149 bps discount</span>
            </div>
            <p className="mt-4 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">Illustrative values, not live market data.</p>
          </div>

          <div className="card p-6">
            <p className="text-sm font-bold text-ink">Market open vs closed</p>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <SessionChip session="Regular" />
                <Badge kind="In line" />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <SessionChip session="Closed" />
                <Badge kind="Not comparable" />
              </div>
              <p className="text-xs leading-relaxed text-slate">
                Closed sessions (or references older than 10 minutes) can&apos;t support a fair live
                comparison — Parity says so instead of showing a stale premium.
              </p>
            </div>
          </div>

          <div className="card p-6">
            <p className="text-sm font-bold text-ink">Liquidity & slippage</p>
            <div className="mt-5 space-y-3">
              {[
                { o: '$100 order', pct: '0.5%' },
                { o: '$1,000 order', pct: '5%' },
                { o: '$10,000 order', pct: '~33%' },
              ].map((r) => (
                <div key={r.o}>
                  <div className="flex justify-between text-xs text-slate"><span>{r.o}</span><span>~{r.pct} impact</span></div>
                  <div className="mt-1 h-2 rounded-full bg-ivory">
                    <div className="h-2 rounded-full bg-cobalt" style={{ width: r.pct === '0.5%' ? '8%' : r.pct === '5%' ? '30%' : '80%' }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">
              Illustrative. Estimate = S / (R + S), R = half of pool liquidity; a live quote is the source of truth for a real trade.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-ivory">
        <div className="container-x flex flex-col items-center py-16 text-center">
          <h2 className="h2">See the comparison on your own assets.</h2>
          <Link href="/download" className="btn-primary mt-6">
            Get Parity <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
