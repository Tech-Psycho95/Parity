import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Scale, ShieldCheck, Wallet, Globe2, Layers } from 'lucide-react';
import { ParityCardMock, Badge } from '@/components/visuals';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Know the gap before you trade',
  description:
    'Tokenized stocks trade beyond traditional market hours. Parity compares their Solana prices with real-world reference prices — premium, discount, liquidity and market status.',
  openGraph: { title: 'Parity — Know the gap before you trade', description: SITE.description },
};

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-ivory">
        <div className="container-x grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <p className="eyebrow rise">Tokenized stocks · Solana · Android</p>
            <h1 className="rise rise-1 mt-4 text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Know the gap before you trade.
            </h1>
            <p className="rise rise-2 mt-6 max-w-lg text-lg leading-relaxed text-slate">
              Tokenized stocks trade beyond traditional market hours. Parity helps you understand how
              their prices compare with reference markets, what liquidity looks like, and when the
              numbers are no longer comparable.
            </p>
            <div className="rise rise-3 mt-8 flex flex-wrap items-center gap-3">
              <Link href="/download" className="btn-primary">
                Get Parity <ArrowRight size={16} />
              </Link>
              <Link href="/how-it-works" className="btn-ghost">
                Explore how it works
              </Link>
            </div>
            <p className="mt-6 text-xs text-slate">Data: CoinGecko API · Not investment advice</p>
          </div>
          <div className="rise rise-2 flex justify-center lg:justify-end">
            <ParityCardMock premium="+33 bps" badge="In line" session="Regular" liq="B" />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="border-b border-border bg-white">
        <div className="container-x grid gap-10 py-20 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow">The problem</p>
            <h2 className="h2 mt-3">Token markets never close. Reference markets do.</h2>
          </div>
          <p className="text-base leading-relaxed text-slate">
            A tokenized Tesla can trade at 2 a.m. on a Saturday, but the Nasdaq is shut. The DEX price
            and the real equity price can drift apart — and most apps show you only one number. That
            hidden difference is a premium or a discount you may be paying without noticing.
          </p>
        </div>
      </section>

      {/* What Parity measures */}
      <section className="border-b border-border bg-ivory">
        <div className="container-x py-20">
          <p className="eyebrow">What Parity measures</p>
          <h2 className="h2 mt-3 max-w-2xl">One comparison, four signals.</h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Scale, title: 'Premium / discount', text: 'Token price vs the real-world reference price, in basis points. In line, Watch, Dislocated — or Not comparable.' },
              { icon: Layers, title: 'Liquidity & slippage', text: 'Pool liquidity, an A–D liquidity grade and estimated price impact for $100 / $1k / $10k orders.' },
              { icon: Globe2, title: 'Market session', text: 'Regular, Pre, After or Closed for the US market (America/New_York, with holidays).' },
              { icon: ShieldCheck, title: 'Security', text: 'Mint and freeze authority status, top-10 holder share and the top pools for each token.' },
            ].map((f) => (
              <div key={f.title} className="card p-6 transition hover:shadow-lift">
                <f.icon size={22} className="text-cobalt" aria-hidden="true" />
                <p className="mt-4 text-sm font-bold text-ink">{f.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium vs discount visual */}
      <section className="border-b border-border bg-white">
        <div className="container-x grid items-center gap-12 py-20 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Premium vs discount</p>
            <h2 className="h2 mt-3">The same formula, two directions.</h2>
            <p className="mt-4 text-base leading-relaxed text-slate">
              premium (bps) = (token price − reference price) / reference price × 10&#8304;. Positive
              means you pay above the reference; negative means a discount. Under 50 bps is{' '}
              <Badge kind="In line" />, 50–150 is <Badge kind="Watch" />, above 150 is{' '}
              <Badge kind="Dislocated" />. When the market is closed or the reference is older than
              10 minutes, Parity shows <Badge kind="Not comparable" /> instead of a misleading number.
            </p>
            <Link href="/methodology" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt hover:underline">
              Read the methodology <ArrowRight size={15} />
            </Link>
          </div>
          <div className="card p-6">
            <div className="space-y-3">
              {[
                { label: 'Token $367.45 · Ref $366.24', value: '+33 bps', badge: 'In line' as const, bar: 'bg-ok', w: 'w-1/4' },
                { label: 'Token $701.20 · Ref $693.10', value: '+117 bps', badge: 'Watch' as const, bar: 'bg-watch', w: 'w-1/2' },
                { label: 'Token $512.00 · Ref $495.00', value: '+343 bps', badge: 'Dislocated' as const, bar: 'bg-off', w: 'w-3/4' },
              ].map((r) => (
                <div key={r.value}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate">{r.label}</span>
                    <Badge kind={r.badge} />
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-ivory">
                    <div className={`h-2 rounded-full ${r.bar} ${r.w}`} />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-ink">{r.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">
              Illustrative values, not live market data.
            </p>
          </div>
        </div>
      </section>

      {/* Solana Mobile */}
      <section className="border-b border-border bg-ink text-ivory">
        <div className="container-x grid items-center gap-10 py-20 lg:grid-cols-2">
          <div>
            <p className="eyebrow !text-ivory/50">Solana Mobile</p>
            <h2 className="h2 mt-3 !text-ivory">A wallet flow that records what you saw.</h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-ivory/70">
              Parity is a native Android app built on Solana Mobile. Connect any Mobile Wallet
              Adapter wallet, then sign a <strong>Devnet Trade Ticket</strong> — a memo transaction
              recording the ticker, token price, reference price, premium, session and timestamp.
              Devnet means the full wallet flow can be demonstrated without mainnet funds.
            </p>
            <Link href="/download" className="btn-primary mt-8 !bg-lime !text-ink hover:!bg-[#d4f88a]">
              <Wallet size={16} /> Get the Android app
            </Link>
          </div>
          <div className="card !bg-ivory p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate">Trade ticket memo</p>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-ink p-4 text-xs leading-relaxed text-lime">
{`Parity trade ticket | ticker:TSLAx | token:… | ref:… | premium_bps:… | session:… | cluster:solana:devnet | Data: CoinGecko API`}
            </pre>
            <p className="mt-3 text-xs text-slate">Signed via MWA — never sent, never a swap. Sign only what you understand.</p>
          </div>
        </div>
      </section>

      {/* Data transparency */}
      <section className="border-b border-border bg-white">
        <div className="container-x py-20">
          <p className="eyebrow">Data transparency</p>
          <h2 className="h2 mt-3 max-w-2xl">Every number has a source.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="card p-6">
              <p className="text-sm font-bold text-ink">CoinGecko API</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                All token market data — price, 24h change, liquidity, volume, pools — comes from the
                CoinGecko onchain API (network: solana) through our Cloudflare Worker proxy. No API
                keys live in the app.
              </p>
            </div>
            <div className="card p-6">
              <p className="text-sm font-bold text-ink">Finnhub reference prices</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                Real-world equity/ETF reference prices come from Finnhub quotes, with the published
                timestamp shown so you can judge freshness (references older than 10 minutes are never
                treated as live).
              </p>
            </div>
            <div className="card p-6">
              <p className="text-sm font-bold text-ink">Honest "Not comparable"</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">
                When the US market is closed or on a holiday, or the reference is stale, Parity says
                "Not comparable" instead of presenting a premium as if it were live.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-ivory">
        <div className="container-x flex flex-col items-center py-20 text-center">
          <h2 className="h2 max-w-xl">Take market clarity with you.</h2>
          <p className="mt-4 max-w-md text-base text-slate">
            Download the Android APK and see the gap on your own wallet.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/download" className="btn-primary">
              Get Parity <ArrowRight size={16} />
            </Link>
            <a href={SITE.repoUrl} target="_blank" rel="noreferrer" className="btn-ghost">
              View on GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
