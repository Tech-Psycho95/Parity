import type { Metadata } from 'next';
import { FaqAccordion } from '@/components/faq-accordion';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Frequently asked questions about Parity: premiums, discounts, Not comparable, the Devnet Trade Ticket, data sources and the Android download.',
};

export default function FaqPage() {
  return (
    <div>
      <section className="border-b border-border bg-white">
        <div className="container-x py-20">
          <p className="eyebrow">FAQ</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Questions, answered honestly.
          </h1>
        </div>
      </section>
      <section className="bg-ivory">
        <div className="container-x max-w-3xl py-16">
          <FaqAccordion />
          <p className="mt-8 text-xs text-slate">Market data: CoinGecko API · {SITE.name} is not investment advice.</p>
        </div>
      </section>
    </div>
  );
}
