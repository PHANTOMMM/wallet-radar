import Link from 'next/link';

function Signal(){return <svg className="signal" viewBox="0 0 440 334" fill="none" aria-hidden="true">
  {Array.from({length:34},(_,i)=><ellipse key={i} cx={206+i*1.1} cy={188-i*1.5} rx={177-i*3.7} ry={62+i*1.55} transform={`rotate(${i*3-26} 220 167)`} stroke="currentColor" strokeOpacity={0.28+i*.016} strokeWidth="1.1"/>)}
  <path d="M220 167L375 48" stroke="currentColor"/><circle cx="375" cy="48" r="6" fill="currentColor"/><circle cx="375" cy="48" r="13" stroke="currentColor"/><circle cx="220" cy="167" r="4" fill="currentColor"/>
</svg>}
export default function Landing(){return <main className="welcome">
  <div className="intro"><div><h1>What’s inside<br/>a wallet?</h1><p>See what a wallet holds, where funds came from and where they went. All you need is a public address.</p>
  <Link className="primary" href="/scan">Explore a wallet <span aria-hidden="true">→</span></Link>
  <small>No sign-in or wallet connection.</small></div><Signal/></div>
  <details><summary>Which networks can I explore?</summary><p>Ethereum, Base, Arbitrum, Optimism, Polygon and BNB Chain. The scanner checks all six and shows you where it finds activity.</p></details>
  <details><summary>What does the activity score mean?</summary><p>It describes how busy a wallet has been in the selected period. It doesn’t tell you whether the owner is trustworthy.</p></details>
</main>}
