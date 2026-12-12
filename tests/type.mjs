import assert from 'node:assert/strict';import {readFileSync as read} from 'node:fs';
const css=read('app/globals.css','utf8');assert(!/manrope/i.test(css));assert(css.includes('IBM Plex Sans'));assert(!read('components/Shell.tsx','utf8').includes('Follow the'));
