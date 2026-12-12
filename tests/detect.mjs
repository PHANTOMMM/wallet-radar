import assert from 'node:assert/strict';
import { decide } from '../lib/detect.ts';
assert.equal(decide(['base'],[]),'base');
assert.equal(decide(['base','bnb'],[]),null);
assert.equal(decide(['base'],['ethereum']),null);
assert.equal(decide([],[]),null);
