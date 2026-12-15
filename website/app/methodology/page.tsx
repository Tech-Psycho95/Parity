import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Methodology',
  description:
    'How Parity computes premium/discount, sessions, liquidity grades and "Not comparable" — and exactly where each data point comes from (CoinGecko onchain API, Finnhub, Solana RPC).',
};

export default function MethodologyPage() {
  return (
    <div>
      <section className="border-b border-border bg-white">
        <div className="container-x py-20">
          <p className="eyebrow">Methodology</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Transparent math, named sources.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate">
            Parity is an informational tool. Every figure it shows comes from a named source, and the
            comparison rules are fixed and testable — the parity engine is a set of pure functions
            with unit tests.
          </p>
        </div>
      </section>

      <section className="border-b border-border bg-ivory">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink">Data sources</h2>
            <ul className="mt-6 space-y-5 text-sm leading-relaxed text-slate">
              <li>
                <strong className="text-ink">CoinGecko API (onchain, network = solana)</strong> — all
                token market data: <code className="rounded bg-white px-1.5 py-0.5 text-xs">GET /onchain/networks/solana/tokens/multi/&#123;mints&#125;</code> (batch of ≤ 30 mints)
                for price, liquidity, volume; <code className="rounded bg-white px-1.5 py-0.5 text-xs">GET /onchain/networks/solana/tokens/&#123;mint&#125;/pools</code> for
                24h change and per-pool data. Served through our Cloudflare Worker
                (<code className="rounded bg-white px-1.5 py-0.5 text-xs">parity-proxy.parity-shv-demo.workers.dev</code>) with a 20 s cache and a
                last-good fallback flagged <code className="rounded bg-white px-1.5 py-0.5 text-xs">stale: true</code>. CoinGecko does <em>not</em> provide
                the reference stock prices.
              </li>
              <li>
                <strong className="text-ink">Finnhub</strong> — reference prices for US equities/ETFs
                via <code className="rounded bg-white px-1.5 py-0.5 text-xs">GET /api/v1/quote</code> (fields: current price <code className="rounded bg-white px-1.5 py-0.5 text-xs">c</code>, timestamp <code className="rounded bg-white px-1.5 py-0.5 text-xs">t</code>).
                A Pyth Hermes code path exists as a fallback; the public Hermes price endpoint
                currently returns 401, so Finnhub is the working source.
              </li>
              <li>
                <strong className="text-ink">Solana RPC (mainnet)</strong> — security info:
                <code className="rounded bg-white px-1.5 py-0.5 text-xs">getAccountInfo</code> (mint/freeze authority),
                <code className="rounded bg-white px-1.5 py-0.5 text-xs">getTokenLargestAccounts</code> + <code className="rounded bg-white px-1.5 py-0.5 text-xs">getTokenSupply</code> (top-10 holder share).
              </li>
            </ul>
          </div>
          <div className="card h-fit p-6">
            <h2 className="text-2xl font-bold tracking-tight text-ink">The comparison rules</h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate">
              <p><strong className="text-ink">premium_bps</strong> = (token_price − reference_price) / reference_price × 10&#8304;</p>
              <p><strong className="text-ink">Session</strong> (America/New_York): Regular 09:30–16:00, Pre 04:00–09:30, After 16:00–20:00, else Closed; weekends and a US holiday list (incl. 25 Dec 2026, 1 Jan 2027) are Closed.</p>
              <p><strong className="text-ink">Comparable</strong> only when the session is not Closed and the reference is younger than 10 minutes.</p>
              <p><strong className="text-ink">Badge</strong>: In line &lt; 50 bps · Watch 50–150 · Dislocated &gt; 150 · otherwise Not comparable.</p>
              <p><strong className="text-ink">Slippage estimate</strong> = S / (R + S), S = order size USD, R = half of pool liquidity USD (rough for concentrated liquidity).</p>
              <p><strong className="text-ink">Liquidity grade</strong>: A if impact &lt; 0.5% at $10k; B if &lt; 0.5% at $1k; C if &lt; 1% at $1k; else D.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-white">
        <div className="container-x py-16">
          <h2 className="text-2xl font-bold tracking-tight text-ink">Why "Not comparable" exists</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate">
            A premium computed from a closed market or a stale reference is not a live signal — it
            would be misleading. Parity refuses to show it as one and labels the state{' '}
            <span className="font-semibold text-ink">Not comparable</span> instead.
          </p>
          <h2 className="mt-12 text-2xl font-bold tracking-tight text-ink">Known limitations</h2>
          <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-base leading-relaxed text-slate">
            <li>Registry ships 5 verified xStocks assets; additional mints require issuer verification.</li>
            <li>Liquidity/slippage figures are estimates from pool reserves; a live DEX quote is the source of truth for an actual trade.</li>
            <li>Top-10 holder share depends on public RPC availability and may show as unavailable.</li>
            <li>No charts, alerts, portfolio tracking or swap execution are included in this build.</li>
            <li>The app is an informational tool — not investment advice.</li>
          </ul>
          <p className="mt-10 text-xs text-slate">Market data: CoinGecko API. Reference prices: Finnhub. Security data: Solana RPC.</p>
        </div>
      </section>
    </div>
  );
}
