import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = path => readFileSync(`.next/server/app/${path}.html`, 'utf8');
assert.ok(html('index').includes('Explore a wallet') && !html('index').includes('<form'), 'Separate welcome page');
assert.ok(html('scan').includes('Auto-detect') && html('scan').includes('Wallet address or transaction hash'));
assert.ok(html('watchlist').includes('Mobile navigation') && html('index').includes('Light mode') && !html('index').includes('<dialog'), 'Direct mobile navigation and theme switch');
assert.ok(html('index').includes('Rotate radar') && html('scan').includes('Clear search'), 'Interactive radar and clearable scanner');
assert.ok(html('scan').includes('Choose network') && html('scan').includes('aria-expanded="false"'), 'Network picker');
