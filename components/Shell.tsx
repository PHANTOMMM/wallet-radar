"use client";
import Link from 'next/link';
import {useRouter,usePathname} from 'next/navigation';
import {useEffect,useRef,useState,useTransition} from 'react';
import {CHAINS,chainById,type ChainId} from '@/lib/chains';
import {decide} from '@/lib/detect';

type Result={matches:ChainId[];unavailable:ChainId[];q:string};
const valid=(s:string)=>/^0x(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(s);
export function SearchBox(){
 const router=useRouter();
 const [text,setText]=useState(''),[mode,setMode]=useState('auto'),[error,setError]=useState('');
 const [result,setResult]=useState<Result|null>(null);
 const [pending,start]=useTransition();
 const q=text.trim().toLowerCase();
 const auto=mode==='auto'&&valid(q);
 const data=auto&&result?.q===q?result:null;
 const target=(id:string)=>`/${q.length===42?'wallet':'tx'}/${id}/${q}`;
 useEffect(()=>{
  if(!auto)return;
  const ac=new AbortController();
  const timer=setTimeout(async()=>{
   try{
    const res=await fetch('/api/detect?q='+q,{signal:ac.signal});
    if(!res.ok)throw Error();
    const json=await res.json();
    if(!ac.signal.aborted)setResult({...json,q});
   }catch{if(!ac.signal.aborted)setResult({q,matches:[],unavailable:CHAINS.map(c=>c.id)});}
  },350);
  return ()=>{clearTimeout(timer);ac.abort()};
 },[auto,q]);
 const selected=mode!=='auto'?mode:data&&decide(data.matches,data.unavailable);
 return <form className="lookup" onSubmit={e=>{e.preventDefault();if(!valid(q))return setError('Use a 0x address (42 characters) or transaction hash (66 characters).');if(selected)start(()=>router.push(target(selected)))}}>
 <div className="fields"><select aria-label="Network" value={mode} onChange={e=>{setMode(e.target.value);setResult(null);setError('')}}><option value="auto">Auto-detect</option>{CHAINS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
 <input aria-label="Wallet address or transaction hash" placeholder="0x address or transaction hash" value={text} onChange={e=>{if(e.target.value.trim().toLowerCase()!==q)setResult(null);setText(e.target.value);setError('')}} autoCapitalize="off" autoComplete="off" spellCheck={false}/>
 <button disabled={pending||(auto&&!selected)}>{pending?'Opening…':auto&&!data?'Checking…':auto&&!selected?'Pick network':'Search'}</button></div>
 {error&&<p role="alert" className="text-out mt-3">{error}</p>}
 <div aria-live="polite" className="found">{auto&&!data?'Checking networks…':data&&<>
 {selected?`Detected ${chainById(selected).name}.`:data.matches.length?'Choose a matching network:':data.unavailable.length?'No verified match. Select a network manually.':'No match found. Select a network manually.'}
 {!selected&&data.matches.map(id=><Link key={id} prefetch={false} href={target(id)}>{chainById(id).name}<span aria-hidden="true">→</span></Link>)}
 {data.unavailable.length>0&&<p>Couldn’t check: {data.unavailable.map(id=>chainById(id).name).join(', ')}.</p>}
 {q.length===42&&<p>Checks native balances and sent transactions. Token-only wallets may not appear.</p>}
 </>}</div></form>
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


export function SiteHeader(){
 const path=usePathname(),drawer=useRef<HTMLDialogElement>(null);
 useEffect(()=>{drawer.current?.close()},[path]);
 const links=[['/','Home','M3 10 12 3 21 10V21H15V14H9V21H3Z'],['/scan','Scan a wallet','M16 16L21 21M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10'],['/watchlist','Watchlist','M5 3H19V21L12 16L5 21Z']];
 const nav=<nav aria-label="Main">{links.map(([href,title,d])=><Link key={href} href={href} onClick={()=>drawer.current?.close()} aria-current={path===href?'page':undefined}><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d}/></svg>{title}</Link>)}</nav>;
 const theme=<button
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
          </button>;
 return <><header className="rail"><Brand/>{nav}<div>{theme} Appearance</div></header>
 <header className="phonebar"><button aria-label="Open navigation" onClick={()=>drawer.current?.showModal()}><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M2 6H22M2 12H22M2 18H16"/></svg></button><Brand/>{theme}</header>
 <dialog aria-label="Navigation" ref={drawer} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}}><div className="tray"><div><Brand/><button aria-label="Close navigation" onClick={()=>drawer.current?.close()}>×</button></div>{nav}</div></dialog></>
}
export function SiteFooter(){return <footer className="end"><p>Wallet Radar · Public data only</p></footer>}
