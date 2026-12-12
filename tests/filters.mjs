import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const src = readFileSync(
  "app/wallet/[chain]/[address]/transactions/page.tsx",
  "utf8",
);
assert.ok(
  src.includes('name="cp"'),
  "Keep the selected flow counterparty when submitting a transaction search",
);
