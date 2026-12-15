export type BadgeKind = 'In line' | 'Watch' | 'Dislocated' | 'Not comparable';

const STYLES: Record<BadgeKind, string> = {
  'In line': 'bg-[#E7F6EC] text-ok border-[#BBE5C8]',
  Watch: 'bg-[#FCF1E3] text-watch border-[#F3DDB8]',
  Dislocated: 'bg-[#FBEAEA] text-off border-[#F1CACA]',
  'Not comparable': 'bg-[#EFF0F2] text-na border-[#E0E2E6]',
};

export function Badge({ kind }: { kind: BadgeKind }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${STYLES[kind]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {kind}
    </span>
  );
}

export function SessionChip({ session }: { session: string }) {
  const open = session === 'Regular';
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1 text-xs font-semibold text-slate">
      <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-ok' : 'bg-na'}`} aria-hidden="true" />
      Market {session.toLowerCase()}
    </span>
  );
}

/** Illustrative product preview. All values are mock — labelled as such in the UI. */
export function ParityCardMock({ premium, badge, session, liq }: {
  premium: string;
  badge: BadgeKind;
  session: string;
  liq: string;
}) {
  return (
    <div className="card w-full max-w-md p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-ink">TSLAx</p>
          <p className="text-xs text-slate">Tesla xStock · Solana</p>
        </div>
        <Badge kind={badge} />
      </div>
      <p className="mt-4 text-4xl font-bold tracking-tight text-ink">$367.45</p>
      <p className="text-xs text-slate">token price · illustrative</p>
      <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <span className="text-slate">Reference price</span>
          <span className="font-medium text-ink">$366.24</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate">Premium</span>
          <span className="font-semibold text-watch">{premium}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate">Liquidity grade</span>
          <span className="font-semibold text-ink">{liq}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate">Session</span>
          <SessionChip session={session} />
        </div>
      </div>
      <p className="mt-4 rounded-lg bg-ivory px-3 py-2 text-[11px] text-slate">
        Illustrative preview — not live market data. Live values: Data: CoinGecko API.
      </p>
    </div>
  );
}
