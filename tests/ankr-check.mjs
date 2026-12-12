// Optional live check. Never print provider responses or request URLs.
const key = process.env.ANKR_API_KEY?.trim();
if (!key || !/^[a-zA-Z0-9_-]+$/.test(key)) {
  console.error('Missing or invalid ANKR_API_KEY. No network request made.');
  process.exit(2);
}
const walletAddress = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045';
for (const blockchain of ['eth','base','arbitrum','optimism','polygon','bsc']) {
  for (const [method,params,field] of [
    ['ankr_getAccountBalance',{blockchain,walletAddress},'assets'],
    ['ankr_getTokenTransfers',{blockchain,address:[walletAddress]},'transfers'],
    ['ankr_getTransactionsByAddress',{blockchain,address:[walletAddress]},'transactions']
  ]) {
    try {
      const response = await fetch('https://rpc.ankr.com/multichain/'+key,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(12000)});
      if(!response.ok){console.error(blockchain,method,'HTTP',response.status);process.exit(1)}
      const data=await response.json();
      if(data.error || !Array.isArray(data.result?.[field])){console.error(blockchain,method,'RPC error or unexpected schema',Number(data.error?.code));process.exit(1)}
      console.log(blockchain,method,'rows:',data.result[field].length);
    } catch {console.error(blockchain,method,'transport or JSON failure');process.exit(1)}
  }
}
