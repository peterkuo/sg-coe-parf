import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="SG"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msParfVal"/);
  assert.match(html, /id="msPaperVal"/);
  assert.match(html, /id="msDeprecVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + zh-TW + zh-CN dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const twKeys = Object.keys(messages['zh-TW']).sort();
  const cnKeys = Object.keys(messages['zh-CN']).sort();
  assert.deepStrictEqual(twKeys, enKeys);
  assert.deepStrictEqual(cnKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
    assert.ok(messages['zh-CN'][field], `Missing zh-CN.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages['zh-TW'][k] && messages['zh-CN'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: Budget 2026 default (30%-5%, S$30k cap) vs historical Pre-Feb 2026 (75%-50%, S$60k cap)', () => {
  assert.equal(calc.DEFAULTS.parfRegime, 'post_feb_2026', 'Default PARF regime must be Budget 2026 post_feb_2026');

  const def = calc.computeSgCoeParf({}, { evaluationDate: '2026-06-01' });
  assert.equal(def.ok, true);
  assert.equal(def.arfSgd, 48000);
  assert.equal(def.parfRatePct, 5);
  assert.equal(def.parfCapSgd, 30000);
  assert.equal(def.parfRebateSgd, 2400);

  const capped2026 = calc.computeSgCoeParf({ ...BASE_DEFAULTS, omvSgd: '80000', deregAgeYears: '4.0' }, { evaluationDate: '2026-06-01' });
  assert.equal(capped2026.ok, true);
  assert.equal(capped2026.arfSgd, 136000);
  assert.equal(capped2026.parfRatePct, 30);
  assert.equal(capped2026.parfRebateSgd, 30000);
  assert.equal(capped2026.isParfCapped, true);

  const classic = calc.computeSgCoeParf({ ...BASE_DEFAULTS, omvSgd: '80000', deregAgeYears: '4.0', parfRegime: 'feb_2023_to_feb_2026' }, { evaluationDate: '2026-06-01' });
  assert.equal(classic.ok, true);
  assert.equal(classic.parfRatePct, 75);
  assert.equal(classic.parfCapSgd, 60000);
  assert.equal(classic.parfRebateSgd, 60000);
  assert.equal(classic.isParfCapped, true);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeSgCoeParf AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeSgCoeParf(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects out-of-window dates, grouped/decimal SGD, out-of-range age, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, omvSgd: '0' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, omvSgd: '-100' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, omvSgd: '1000001' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, omvSgd: '40,000' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, omvSgd: '40000.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, coeSgd: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, coeSgd: '300001' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, deregAgeYears: '-0.1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, deregAgeYears: '15.1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, deregAgeYears: '9.55' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, parfRegime: 'classic' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vesOffset: '-25000' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, dealerMarginSgd: '-1' }, '2026-06-01'],
    [BASE_DEFAULTS, '2026-02-12'],
    [BASE_DEFAULTS, '2027-01-01'],
    [BASE_DEFAULTS, '2026-02-30']
  ];

  for (const [inp, evalDate] of badCases) {
    const a = calc.computeSgCoeParf(inp, { evaluationDate: evalDate });
    assert.equal(a.ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${evalDate}`);
    const b = engine.evaluate(inp, { evaluationDate: evalDate });
    assert.equal(b.actionsAllowed, false, `engine should reject ${JSON.stringify(inp)} @ ${evalDate}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('sg-coe-parf', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/sg-coe-parf/');
  assert.equal(shell.getCleanShareUrl('sg-coe-parf', { protocol: 'https:', origin: 'https://example.test', pathname: '/sg-coe-parf/' }), 'https://example.test/sg-coe-parf/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, parfRegime: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeSgCoeParf(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
