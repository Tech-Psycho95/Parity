import Link from 'next/link';

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Parity home">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={dark ? '#F6F5F1' : '#101827'} />
        <path
          d="M9 22V10h5.2c2.9 0 4.8 1.7 4.8 4.2 0 1.8-1 3-2.6 3.6l3 4.2h-3.4l-2.6-3.8h-1.6V22H9zm3.2-6.2h1.8c1.3 0 2.1-.7 2.1-1.8s-.8-1.8-2.1-1.8h-1.8v3.6z"
          fill={dark ? '#101827' : '#F6F5F1'}
        />
        <rect x="22.5" y="9" width="2.5" height="14" rx="1.25" fill="#C7F36A" />
      </svg>
      <span className={`text-lg font-bold tracking-tight ${dark ? 'text-ivory' : 'text-ink'}`}>Parity</span>
    </Link>
  );
}
