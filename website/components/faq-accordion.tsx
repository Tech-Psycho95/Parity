'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

const FAQS: { q: string; a: string; link?: { href: string; label: string } }[] = [
  {
    q: 'What is Parity?',
    a: 'Parity is a native Android app (Solana Seeker compatible) that lists tokenized stocks/ETFs on Solana and compares their token prices with real-world reference equity prices — showing the premium or discount in basis points, liquidity, and whether the US market is open.',
  },
  {
    q: 'Why do tokenized stocks trade when stock markets are closed?',
    a: 'Crypto markets run 24/7, so a tokenized stock can change hands at any hour — including nights, weekends and holidays. The underlying equity market only trades during its session (Regular 09:30–16:00 America/New_York, plus Pre/After hours).',
  },
  {
    q: 'What does a premium or discount mean?',
    a: 'premium (bps) = (token price − reference price) / reference price × 10,000. A positive premium means the token trades above the reference price; a negative value is a discount. Parity badges it: In line under 50 bps, Watch 50–150, Dislocated above 150.',
  },
  {
    q: 'What does "Not comparable" mean?',
    a: 'It means a fair live comparison is not possible right now: the US market session is Closed (or a holiday), or the reference price is older than 10 minutes. Instead of showing a stale premium as if it were live, Parity labels the state Not comparable.',
  },
  {
    q: 'Does Parity execute real trades?',
    a: 'No. This build is informational plus a signing demo: there is no swap/quote integration. The only signing action is the Devnet Trade Ticket, a memo transaction that is signed but never broadcast.',
  },
  {
    q: 'What is the Devnet Trade Ticket?',
    a: 'A memo-only transaction signed through the Mobile Wallet Adapter on devnet. The memo records the ticker, token price, reference price, premium bps, market session, cluster, timestamp and "Data: CoinGecko API" — proof of the wallet flow without spending mainnet funds. On success the app shows a Solscan link (devnet).',
  },
  {
    q: 'How does wallet connection work?',
    a: "Parity uses Solana Mobile's Mobile Wallet Adapter (MWA): the app calls connect(), the user approves in their MWA wallet (e.g. the Solana Mobile Fake Wallet for testing), and signing requests go through signTransactions.",
  },
  {
    q: 'Where does Parity obtain its data?',
    a: 'Token market data (price, 24h change, liquidity, volume, pools) comes from the CoinGecko onchain API for Solana, via a Cloudflare Worker proxy that holds the API key — the app itself contains no keys. Reference equity prices come from Finnhub. Security info comes from the Solana RPC. Every data screen carries "Data: CoinGecko API" attribution.',
    link: { href: '/methodology', label: 'Read the methodology' },
  },
  {
    q: 'Is Parity financial advice?',
    a: 'No. Parity is an informational tool. It is not investment advice, and tokenized assets may be restricted in your jurisdiction. Only sign transactions you fully understand.',
  },
  {
    q: 'How do I download the Android application?',
    a: 'See the Download page: the APK is distributed through GitHub Releases. Enable USB debugging, install an MWA wallet such as the Fake Wallet, sideload or adb-install the APK — the app defaults to devnet for the Trade Ticket demo.',
    link: { href: '/download', label: 'Go to Download' },
  },
];

export function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="card overflow-hidden">
            <button
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
            >
              <span className="text-sm font-bold text-ink sm:text-base">{f.q}</span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-slate transition-transform ${isOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {isOpen ? (
              <div id={`faq-panel-${i}`} className="px-6 pb-5 text-sm leading-relaxed text-slate">
                {f.a}{' '}
                {f.link ? (
                  <Link href={f.link.href} className="font-semibold text-cobalt hover:underline">
                    {f.link.label}
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
