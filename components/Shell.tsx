"use client";
import Link from 'next/link';
import {useRouter,usePathname} from 'next/navigation';
import {useEffect,useRef,useState,useTransition} from 'react';
import {CHAINS,chainById,type ChainId} from '@/lib/chains';
import {decide} from '@/lib/detect';

type Result={matches:ChainId[];unavailable:ChainId[];q:string};
const valid=(s:string)=>/^0x(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(s);
function Networks({mode,pick}:{mode:string;pick:(id:string)=>void}){
 const [open,setOpen]=useState(false), trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{if(!trigger.current?.parentElement?.contains(e.target as Node))setOpen(false)};
  document.addEventListener('pointerdown',outside);
  return ()=>document.removeEventListener('pointerdown',outside);
 },[open]);
 const items=[{id:'auto',name:'Auto-detect'},...CHAINS];
 const current=items.find(c=>c.id===mode)!;
 return <div className="network" onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}} onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}}>
 <button className="choose" ref={trigger} aria-expanded={open} aria-label={`Choose network: ${current.name}`} type="button" onClick={()=>setOpen(!open)}>{current.name}<svg width="17" height="17" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="1.7"><path d="M4 7L10 13L16 7"/></svg></button>
 {open&&<div className="picker" role="group" aria-label="Networks">{items.map(c=><button type="button" key={c.id} data-chain={c.id} aria-pressed={mode===c.id} onMouseDown={e=>e.preventDefault()} onClick={()=>{pick(c.id);setOpen(false);trigger.current?.focus()}}>{c.name}{mode===c.id&&<span>✓</span>}</button>)}</div>}
 </div>
}
export function SearchBox(){
 const router=useRouter(),field=useRef<HTMLInputElement>(null);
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
 return <form className="lookup" onSubmit={e=>{e.preventDefault();if(!valid(q)){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)field.current?.animate([0,-5,4,-3,2,0].map(x=>({transform:`translateX(${x}px)`})),260);field.current?.focus();return setError('Use a 0x address (42 characters) or transaction hash (66 characters).');}if(selected)start(()=>router.push(target(selected)))}}>
 <div className="fields"><Networks mode={mode} pick={id=>{setMode(id);setResult(null);setError('')}}/>
 <div className="addressBox"><input ref={field} aria-label="Wallet address or transaction hash" placeholder="0x address or transaction hash" value={text} onChange={e=>{if(e.target.value.trim().toLowerCase()!==q)setResult(null);setText(e.target.value);setError('')}} autoCapitalize="off" autoComplete="off" spellCheck={false}/><button type="button" hidden={!text} aria-label="Clear search" onClick={()=>{setText('');setError('');setResult(null);field.current?.focus()}}>×</button></div>
 <button disabled={pending||(auto&&!selected)}>{pending?'Opening…':auto&&!data?'Checking…':auto&&!selected?'Pick network':'Search'}</button></div>
 {error&&<p role="alert" className="text-out mt-3">{error}</p>}
 <div aria-live="polite" className="found">{auto&&!data?'Checking networks…':data&&<>
 <strong>{selected?`Detected ${chainById(selected).name}.`:data.matches.length?'Choose a matching network:':data.unavailable.length?'No verified match. Select a network manually.':'No match found. Select a network manually.'}</strong>
 {!selected&&data.matches.map(id=><Link data-chain={id} key={id} prefetch={false} href={target(id)}>{chainById(id).name}<span aria-hidden="true">→</span></Link>)}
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


const links=[
 ['/','Home','M3 10Q3 9 4 8L10 3Q12 1 14 3L20 8Q21 9 21 10V18Q21 21 18 21H6Q3 21 3 18ZM9 16H15'],
 ['/scan','Scan','M3 8V6Q3 3 6 3H8M16 3H18Q21 3 21 6V8M21 16V18Q21 21 18 21H16M8 21H6Q3 21 3 18V16M2 12H22'],
 ['/watchlist','Watchlist','M5 6Q5 3 8 3H16Q19 3 19 6V21L12 16L5 21ZM9 8H15']
];
export function SiteHeader(){
 const path=usePathname(), bar=useRef<HTMLDivElement>(null);
 const [light,setLight]=useState(false);
 useEffect(()=>{
  setLight(document.documentElement.dataset.mode==='light');
  function progress(){const h=document.documentElement.scrollHeight-innerHeight;if(bar.current)bar.current.style.transform=`scaleX(${h>0?Math.min(1,Math.max(0,scrollY/h)):0})`}
  const resize=new ResizeObserver(progress);resize.observe(document.body);progress();
  window.addEventListener('scroll',progress,{passive:true});
  return ()=>{resize.disconnect();window.removeEventListener('scroll',progress)};
 },[path]);
 const active=path==='/'?0:path.startsWith('/watchlist')?2:1;
 function nav(mobile:boolean){return <nav className={mobile?'dock':'sideLinks'} aria-label={mobile?'Mobile navigation':'Main'} data-tab={active}>
 {links.map(([href,title,d],i)=><Link key={href} href={href} aria-current={active===i?path===href?'page':'location':undefined}>
 <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d}/></svg>{title}</Link>)}</nav>}
 const theme=<button className="solar" role="switch" aria-label="Light mode" aria-checked={light} onClick={()=>{
   const mode=light?'dark':'light';setLight(!light);document.documentElement.dataset.mode=mode;
   try{localStorage.setItem('radar-theme',mode)}catch{}
 }}><span aria-hidden="true"><svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/></svg><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M11 2A10 10 0 1 0 22 14A10 10 0 0 1 11 2"/></svg></span></button>;
 return <><div className="reading" ref={bar} aria-hidden="true"/><header className="rail"><Brand/>{nav(false)}<div>Light mode{theme}</div></header>
 <header className="phonebar"><Brand/>{theme}</header>{nav(true)}</>
}
export function SiteFooter(){return <footer className="end"><p>Wallet Radar</p><a href="#top" onClick={e=>{e.preventDefault();window.scrollTo({top:0});document.querySelector<HTMLElement>(innerWidth<980?'.phonebar a':'.rail a')?.focus({preventScroll:true})}}>Back to top ↑</a></footer>}