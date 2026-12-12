import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const html = readFileSync(".next/server/app/index.html", "utf8");
assert.ok(
  html.includes('aria-label="Network"') &&
    html.includes('aria-label="Wallet address or transaction hash"'),
  "Home must offer direct lookup",
);
