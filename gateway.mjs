import {mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function gateway(origin){
 const url=new URL(origin);
 if(url.protocol!=='https:'||url.origin!==origin||!url.hostname.includes('.')||url.hostname.endsWith('.vercel.app')||url.port||!/[a-z]{2,}$/.test(url.hostname))throw Error('Use the bare HTTPS origin of the verified external Wallet Radar deployment.');
 return {framework:null,buildCommand:null,installCommand:null,rewrites:[{source:'/:path*',destination:origin+'/:path*'}]};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const config=gateway(process.argv[2]);const dir=process.argv[3];mkdirSync(dir);writeFileSync(dir+'/vercel.json',JSON.stringify(config,null,2),{flag:'wx'});}
