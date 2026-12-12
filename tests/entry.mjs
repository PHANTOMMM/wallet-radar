import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = path => readFileSync(`.next/server/app/${path}.html`, 'utf8');
assert.ok(html('index').includes('Explore a wallet') && !html('index').includes('<form'), 'Separate welcome page');
assert.ok(html('scan').includes('Auto-detect') && html('scan').includes('Wallet address or transaction hash'));
assert.ok(html('watchlist').includes('Open navigation'));
