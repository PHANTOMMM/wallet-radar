import {CHAINS, type Chain} from '@/lib/chains';
import {memo} from '@/lib/memo';
import {isAddr,isHash} from '@/lib/server';

const limits=new Map<string,number[]>();
function allowed(ip:string){
  const now=Date.now();
  const hits=(limits.get(ip)??[]).filter(t=>now-t<60000);
  if(hits.length>=12)return false;
  limits.set(ip,[...hits,now]);
  if(limits.size>2000)limits.delete(limits.keys().next().value!);
  return true;
}
const networks: Record<Chain['id'],string> = {ethereum:'ethereum',base:'base',polygon:'polygon-bor',bnb:'bsc',arbitrum:'arbitrum-one',optimism:'optimism'};
async function probe(c:Chain,q:string){
  const hash=isHash(q);
  const methods=hash?['eth_getTransactionByHash']:['eth_getBalance','eth_getTransactionCount'];
  const batch=methods.map((method,id)=>({jsonrpc:'2.0',id,method,params:hash?[q]:[q,'latest']}));
  const res=await fetch(`https://${networks[c.id]}-rpc.publicnode.com`,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(5500),body:JSON.stringify(batch)});
  if(!res.ok)throw Error();
  const rows=await res.json();
  if(!Array.isArray(rows))throw Error();
  const values=methods.map((_,i)=>{
    const row=rows.find(x=>x?.id===i);
    if(!row||row.error||!('result' in row))throw Error();
    if(hash){if(row.result===null)return false;if(row.result?.hash?.toLowerCase()!==q)throw Error();return true;}
    if(typeof row.result!=='string'||!/^0x[0-9a-f]+$/i.test(row.result))throw Error();
    return BigInt(row.result)>0n;
  });
  return values.some(Boolean);
}
export async function GET(req:Request){
  const q=(new URL(req.url).searchParams.get('q')??'').trim().toLowerCase();
  if(!isAddr(q)&&!isHash(q))return Response.json({error:'Invalid input'},{status:400});
  if(!allowed(req.headers.get('x-real-ip')??'local'))return Response.json({error:'Slow down'},{status:429});
  const results=await Promise.all(CHAINS.map(c=>memo(`detect:${c.id}:${q}`,120000,()=>probe(c,q)).catch(()=>null)));
  const ids=(v:boolean|null)=>CHAINS.filter((_,i)=>results[i]===v).map(c=>c.id);
  return Response.json({matches:ids(true),unavailable:ids(null)},{headers:{'Cache-Control':'private, no-store'}});
}