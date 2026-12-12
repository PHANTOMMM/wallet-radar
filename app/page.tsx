import Globe from '@/components/Globe';
import Link from 'next/link';
export default function Landing(){return <main className="welcome">
 <section className="intro">
 <div className="horizon"><Globe/></div>
 <div className="pitch"><h1>Follow the<br/> <em>money.</em></h1>
 <p>Look inside a public wallet. Trace transfers and holdings across six networks.</p>
 <Link className="primary" href="/scan">Explore a wallet
  <span className="launch" aria-hidden="true">
   <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5.5 18.5 18 6M6.5 6H18v11.5" />
   </svg>
  </span>
 </Link>
 <small>No sign-in or wallet connection.</small></div></section>
 <section className="questions"><h2>Before you scan</h2>
 <details><summary>Which networks can I explore?</summary><p>Ethereum, Base, Arbitrum, Optimism, Polygon and BNB Chain. Paste an address to see matching networks.</p></details>
 <details><summary>Why are there multiple matches?</summary><p>One address can hold funds on several networks. Pick a match to inspect it. If a wallet holds only tokens, select its network manually.</p></details>
 <details><summary>What does the activity score mean?</summary><p>It measures activity during the selected period, not whether the owner is trustworthy.</p></details></section></main>}