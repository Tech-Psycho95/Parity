import Link from 'next/link';
import { Logo } from '@/components/logo';
import { SITE } from '@/lib/site';

export function Footer() {
  return (
    <footer className="border-t border-border bg-ink text-ivory">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
            Tokenized stocks trade 24/7. Their reference markets don&apos;t. Parity shows the gap —
            premium, discount, liquidity and market status — before you trade.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ivory/50">Product</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-ivory/80 hover:text-lime" href="/product">Features</Link></li>
            <li><Link className="text-ivory/80 hover:text-lime" href="/how-it-works">How it works</Link></li>
            <li><Link className="text-ivory/80 hover:text-lime" href="/methodology">Methodology</Link></li>
            <li><Link className="text-ivory/80 hover:text-lime" href="/faq">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ivory/50">Resources</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="text-ivory/80 hover:text-lime" href="/download">Download APK</Link></li>
            <li>
              <a className="text-ivory/80 hover:text-lime" href={SITE.repoUrl} target="_blank" rel="noreferrer">
                GitHub repository
              </a>
            </li>
            <li>
              <a className="text-ivory/80 hover:text-lime" href={`${SITE.repoUrl}#readme`} target="_blank" rel="noreferrer">
                Documentation
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Parity. Informational tool — not investment advice. Tokenized assets may be restricted in your jurisdiction.</p>
          <p>Market data: CoinGecko API</p>
        </div>
      </div>
    </footer>
  );
}
