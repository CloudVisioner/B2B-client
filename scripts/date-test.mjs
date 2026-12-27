// Tests for the date helpers (no test runner in this project). Run: npm run test:dates
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'libs', 'utils');
const out = mkdtempSync(join(tmpdir(), 'dates-'));
mkdirSync(join(out, 'utils'));
mkdirSync(join(out, 'i18n'));
writeFileSync(join(out, 'i18n', 'ko.json'), '{}');
for (const name of ['../i18n/index', 'dateInput', 'quoteDate', 'deadline', 'filterDate']) {
  const js = ts.transpileModule(readFileSync(join(src, `${name}.ts`), 'utf8'), { compilerOptions: { esModuleInterop: true, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  writeFileSync(join(out, 'utils', `${name}.js`), js.outputText);
}
const { parseDateInput, toDateTimeValue } = require(join(out, 'utils', 'dateInput.js'));
const { validUntilToIso, validUntilError, validUntilBounds } = require(join(out, 'utils', 'quoteDate.js'));
const { deadlineError } = require(join(out, 'utils', 'deadline.js'));
const { filterDateToIso, filterDateError } = require(join(out, 'utils', 'filterDate.js'));
process.on('exit', () => rmSync(out, { recursive: true, force: true }));

const now = new Date(2027, 0, 10, 12, 0);
const INVALID = ['', 'abc', '2027-13-01', '2027-02-31', '2027-01-20T25:00', '22222-01-01', '22222-01-01T10:00', '+022222-01-01', '0002-01-01'];

test('invalid and 5-digit-year values never throw', () => {
  for (const value of INVALID) {
    assert.equal(parseDateInput(value), null, value);
    assert.equal(validUntilToIso(value, null, now), null, value);
    assert.equal(filterDateToIso(value), undefined, value);
    assert.notEqual(deadlineError(value, now), '', value);
  }
});

test('quote: past and too far', () => {
  assert.match(validUntilError('2027-01-09T12:00', null, now), /future/);
  assert.match(validUntilError('2027-01-10T12:00', null, now), /future/);
  assert.match(validUntilError('2027-04-11T12:01', null, now), /90 days/);
  assert.match(validUntilError('2027-01-22T12:00', '2027-01-20T00:00:00Z', now), /deadline/);
  assert.match(validUntilError('', '2027-01-01T00:00:00Z', now), /has passed/);
  assert.equal(validUntilError('', null, now), '');
  assert.equal(validUntilToIso('2027-01-12T09:30', '2027-01-20T00:00:00Z', now), new Date(2027, 0, 12, 9, 30).toISOString());
});

test('quote: input limits follow the deadline, or 90 days', () => {
  assert.equal(validUntilBounds(null, now).min, '2027-01-10T12:01');
  assert.equal(validUntilBounds(null, now).max, toDateTimeValue(new Date(now.getTime() + 90 * 86400000)));
  const max = validUntilBounds('2027-01-20T00:00:00Z', now).max;
  assert.ok(max.startsWith('2027-01-20'), max);
  assert.equal(validUntilError(max, '2027-01-20T00:00:00Z', now), '');
});

test('deadline and admin filter limits', () => {
  assert.match(deadlineError('2027-01-09', now), /past/);
  assert.match(deadlineError('2029-01-11', now), /2 years/);
  assert.equal(deadlineError('2027-01-10', now), '');
  assert.match(filterDateError('2027-01-11', now), /future/);
  assert.match(filterDateError('1999-12-31', now), /before 2000/);
});
