'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/logo';
import { SITE } from '@/lib/site';

const LINKS = [
  { href: '/product', label: 'Product' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/faq', label: 'FAQ' },
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-ivory/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm font-medium transition hover:text-cobalt ${
                pathname === l.href ? 'text-cobalt' : 'text-slate'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/download" className="btn-primary !px-5 !py-2.5">
            Get Parity
          </Link>
        </nav>
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open ? (
        <nav className="border-t border-border bg-ivory md:hidden" aria-label="Mobile">
          <div className="container-x flex flex-col gap-1 py-4">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-white"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/download" onClick={() => setOpen(false)} className="btn-primary mt-2">
              Get Parity
            </Link>
            <a href={SITE.repoUrl} className="btn-ghost mt-2" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
