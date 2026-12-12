"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CHAINS, chainById, type ChainId } from "@/lib/chains";
import { walletHref } from "@/lib/links";

const isAddr = (s: string) => /^0x[0-9a-fA-F]{40}$/.test(s);
const isHash = (s: string) => /^0x[0-9a-fA-F]{64}$/.test(s);

export function SearchBox({
  initialChain = "ethereum",
  compact = false,
  hero = false,
}: {
  initialChain?: ChainId;
  compact?: boolean;
  hero?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [chain, setChain] = useState<ChainId>(initialChain);
  const [err, setErr] = useState("");

  const [pending, start] = useTransition();
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    const target = isAddr(v)
      ? walletHref(chain, v.toLowerCase())
      : isHash(v)
        ? `/tx/${chain}/${v.toLowerCase()}`
        : null;
    if (!target) {
      setErr(
        "Enter a public 0x address (42 characters) or transaction hash (66 characters).",
      );
      return;
    }
    setErr("");
    start(() => router.push(target));
  };
  const form = (
    <form
      className={`lookup ${compact ? "compact" : ""}`}
      onSubmit={go}
      aria-busy={pending}
    >
      <div className="fields">
        <select
          aria-label="Network"
          value={chain}
          onChange={(e) => setChain(e.target.value as ChainId)}
        >
          {CHAINS.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          aria-label="Wallet address or transaction hash"
          value={q}
          aria-invalid={!!err}
          aria-describedby={err ? "lookup-error" : undefined}
          onChange={(e) => {
            setQ(e.target.value);
            setErr("");
          }}
          placeholder="Address or transaction hash"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <button disabled={pending}>{pending ? "Scanning…" : "Search"}</button>
      </div>
      {err && (
        <p id="lookup-error" className="text-out mt-2 text-sm" role="alert">
          {err}
        </p>
      )}
    </form>
  );
  if (!hero) return form;
  return (
<section className="finder"><h1>Wallet explorer</h1>{form}<details><summary>What can I search?</summary><p>Choose the network, then paste a public wallet address or transaction hash starting with 0x. Never enter a recovery phrase or private key.</p></details></section>);
}

function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Wallet Radar home">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M29 15a13 13 0 1 1-12-12M23 16a7 7 0 1 1-7-7M16 16L28 4" />
        <circle cx="16" cy="16" r="1.8" />
      </svg>
      Wallet Radar
    </Link>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const chain = chainById(path.split("/")[2]);
  return (
    <header className="mast">
      <div>
        <Brand />
        <nav aria-label="Main">
          <Link
            aria-current={path === "/scan" ? "page" : undefined}
            href="/scan"
          >
            Scan
          </Link>
          <Link
            aria-current={path === "/watchlist" ? "page" : undefined}
            href="/watchlist"
          >
            Watchlist
          </Link>
          <button
            className="theme"
            aria-label="Switch color theme"
            onClick={() => {
              const root = document.documentElement;
              const light = getComputedStyle(root).colorScheme !== "light";
              root.dataset.mode = light ? "light" : "dark";
              try {
                localStorage.setItem("radar-theme", root.dataset.mode);
              } catch {}
            }}
          >
            ◐
          </button>
        </nav>
      </div>
      {path !== "/" && path !== "/scan" && !path.startsWith("/wallet/") && (
        <SearchBox key={path} compact initialChain={chain.id} />
      )}
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="end">
      <div>
        <Brand />
        <Link href="/scan">New scan ↗</Link>
      </div>
      <p>
        Public blockchain data only. The score measures activity, not
        trustworthiness. Not financial advice.
      </p>
    </footer>
  );
}