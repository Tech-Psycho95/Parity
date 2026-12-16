import type { Metadata } from 'next';
import { Download, Github, Smartphone, Wallet, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Download',
  description:
    'Download the Parity Android APK from GitHub Releases, install it on your phone, connect an MWA wallet and try the Devnet Trade Ticket.',
};

export default function DownloadPage() {
  return (
    <div>
      <section className="border-b border-border bg-ink text-ivory">
        <div className="container-x flex flex-col items-center py-24 text-center">
          <p className="eyebrow !text-lime">Android · Solana Seeker compatible</p>
          <h1 className="mt-4 max-w-2xl text-5xl font-bold tracking-tight sm:text-6xl">
            Take market clarity with you.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ivory/70">
            Parity is a native Android app. Download the APK, connect a Mobile Wallet Adapter wallet,
            and see the premium on your own assets.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a
              href={SITE.downloadUrl}
              className="btn-primary !bg-lime !text-ink hover:!bg-[#d4f88a]"
              download={SITE.apkFileName}
            >
              <Download size={16} /> Download Android APK
            </a>
            <a href={SITE.releasesUrl} target="_blank" rel="noreferrer" className="btn-ghost !border-ivory/25 !bg-transparent !text-ivory hover:!border-ivory/60">
              <Github size={16} /> View all GitHub Releases
            </a>
          </div>
          <p className="mt-5 max-w-md rounded-lg border border-ivory/15 bg-ivory/5 px-4 py-3 text-xs leading-relaxed text-ivory/60">
            Android preview. Requires Android. This version is distributed outside the Google Play
            Store and must be installed manually (debug-keystore signed; defaults to Solana Devnet).
            Release asset: <code>{SITE.apkFileName}</code> · tag <code>{SITE.releaseTag}</code>
          </p>
        </div>
      </section>

      <section className="bg-ivory">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2">
          <div className="card p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Smartphone size={20} className="text-cobalt" /> Install on your phone
            </h2>
            <ol className="mt-5 space-y-3 text-sm leading-relaxed text-slate">
              <li className="flex gap-3"><span className="font-bold text-ink">1.</span> Enable USB debugging (Settings → Developer options) and connect the phone.</li>
              <li className="flex gap-3"><span className="font-bold text-ink">2.</span> Install an MWA wallet — for testing, the Solana Mobile Fake Wallet (github.com/solana-mobile/mobile-wallet-adapter/releases).</li>
              <li className="flex gap-3"><span className="font-bold text-ink">3.</span> <code className="rounded bg-ivory px-1.5 py-0.5 text-xs">adb install -r app-release.apk</code> — or sideload the file directly.</li>
              <li className="flex gap-3"><span className="font-bold text-ink">4.</span> Open Parity → Markets → tap an asset → connect wallet → <strong>Sign Trade Ticket (devnet)</strong>.</li>
            </ol>
          </div>
          <div className="card p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <Wallet size={20} className="text-cobalt" /> Devnet demo
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-slate">
              The app defaults to <strong>devnet</strong>. The Trade Ticket is a memo transaction signed
              through MWA that records ticker, token price, reference price, premium bps, session and
              timestamp — it is <strong>never broadcast</strong>, so the wallet flow can be demonstrated
              without mainnet funds. On success you get a Solscan link.
            </p>
            <div className="mt-5 space-y-2 text-sm text-slate">
              <p className="flex items-center gap-2"><CheckCircle2 size={15} className="text-ok" /> No API keys in the app — data via the public proxy</p>
              <p className="flex items-center gap-2"><CheckCircle2 size={15} className="text-ok" /> Data: CoinGecko API attribution on every data screen</p>
              <p className="flex items-center gap-2"><ShieldAlert size={15} className="text-watch" /> Only sign transactions you fully understand</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-white">
        <div className="container-x py-12 text-center">
          <p className="text-sm text-slate">
            Informational tool — not investment advice. Tokenized assets may be restricted in your jurisdiction. Market data: CoinGecko API.
          </p>
        </div>
      </section>
    </div>
  );
}
