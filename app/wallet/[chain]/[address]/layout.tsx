import { Balance } from "@/components/Balance";
import type { Metadata } from "next";
import { ErrorBox } from "@/components/Errors";
import { VisitTracker } from "@/components/HomeClient";
import { WatchButton } from "@/components/WatchButton";
import { explorerUrl } from "@/lib/chains";

import { TabLink } from "@/components/TabLink";
import { wantAddr, wantChain } from "@/lib/page";
import { AppError, loadWallet } from "@/lib/server";
import { flow, inWindow, usd } from "@/lib/mock";
import { walletHref } from "@/lib/links";
import { short } from "@/lib/format";

type P = { chain: string; address: string };

export const maxDuration = 30;
export async function generateMetadata({ params }: { params: Promise<P> }): Promise<Metadata> {
  const p = await params;
  const chain = wantChain(p.chain), address = wantAddr(p.address);
  try {
    const w = await loadWallet(chain, address);
    const d = `${chain.name} wallet ${short(address)}: ${usd(w.balance)} across ${w.holdings.length} assets, ${inWindow(w, "24h").length} transactions in the last 24h.`;
    return { title: `${short(address)} on ${chain.name}`, description: d, openGraph: { title: `${short(address)} on ${chain.name} · Wallet Radar`, description: d }, twitter: { card: "summary", title: `${short(address)} on ${chain.name}`, description: d } };
  } catch { return { title: `${short(address)} on ${chain.name}` }; }
}

export default async function WalletLayout({ children, params }: { children: React.ReactNode; params: Promise<P> }) {
  const p = await params;
  const chain = wantChain(p.chain), address = wantAddr(p.address);
  let w;
  try { w = await loadWallet(chain, address); }
  catch (e) {
    const m = e instanceof AppError ? e.message : "Could not load this wallet right now";
    return <ErrorBox title="Could not read this wallet" message={m} hint="Check the network and try again. No balance is shown when data is unavailable." />;
  }
  const f = flow(inWindow(w, "24h"));
  const base = (t: string) => walletHref(chain.id, address, t);
  return (
    <main className="wallet space-y-4">
<section className="identity">
<div className="account"><details><summary><span className="hash">{short(address)}</span> <span>{chain.name}</span></summary><p className="hash break-all">{address}</p><a href={explorerUrl(chain,"address",address)} target="_blank" rel="noopener noreferrer">View on explorer ↗</a></details><WatchButton chain={chain.id} address={address} balance={w.balance} asOf={w.asOf}/></div>
<Balance value={usd(w.balance)} />
<div className="daily"><span className={f.net>=0?"text-accent":"text-out"}>{f.net>=0?"+":""}{usd(f.net)}</span> net flow in 24h</div>
<details className="stats"><summary>{w.holdings.length} assets, {w.txCount.toLocaleString("en-US")} transactions sent</summary><p>Received in 24h: {usd(f.incoming)}<br/>Sent in 24h: {usd(f.outgoing)}</p></details></section>
      <nav className="scroll-x -mx-1 flex gap-1 px-1" aria-label="Wallet sections">
        {[["Overview", ""], ["Transactions", "transactions"], ["Flow", "flow"], ["Assets", "assets"]].map(([l, t]) => (
          <TabLink key={l} href={base(t)} label={l} />
        ))}
      </nav>
      {w.pricesPartial && <p role="status" className="rounded-md border border-out/40 bg-surface px-3 py-2 text-xs text-out">Some token prices could not be loaded right now, so the totals below may be too low. Refresh in a minute.</p>}
      {w.truncated && <p className="rounded-md border border-line bg-surface px-3 py-2 text-xs text-mute">This wallet is very busy. Part of the older activity in this window may be missing. Open Transactions and use “Load more” to read further back.</p>}
      <VisitTracker chain={chain.id} address={address} balance={w.balance} asOf={w.asOf} />
      {children}
    </main>
  );
}
