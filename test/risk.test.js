'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {calculate} = require('../risk');

test('fictional annual scenario', () => {
  const result = calculate({prob: 12, loss: 420000, effP: 35, effD: 20, cost: 18000});
  assert.equal(result.base, 50400);
  assert.ok(Math.abs(result.residual - 26208) < 1e-8);
  assert.ok(Math.abs(result.saving - 24192) < 1e-8);
  assert.ok(Math.abs(result.net - 6192) < 1e-8);
  assert.ok(Math.abs(result.rosi - 34.4) < 1e-8);
});

test('zero cost has no ROSI and zero risk has no expected loss', () => {
  const result = calculate({prob: 0, loss: 420000, effP: 35, effD: 20, cost: 0});
  assert.equal(result.base, 0);
  assert.equal(result.residual, 0);
  assert.equal(result.rosi, null);
});

test('rejects invalid values', () => {
  for (const input of [
    {prob: 101, loss: 1, effP: 0, effD: 0, cost: 0},
    {prob: 10, loss: -1, effP: 0, effD: 0, cost: 0},
    {prob: NaN, loss: 1, effP: 0, effD: 0, cost: 0},
  ]) assert.throws(() => calculate(input));
});

const base = {prob: 12, loss: 420000, effP: 35, effD: 20, cost: 18000};

test('accepts boundary values', () => {
  const full = calculate({prob: 100, loss: 1e9, effP: 100, effD: 100, cost: 1e9});
  assert.equal(full.base, 1e9);
  assert.equal(full.residual, 0);
  assert.equal(full.saving, 1e9);
  assert.equal(full.net, 0);
  assert.equal(full.rosi, 0);
  assert.equal(calculate({...base, prob: 100}).base, 420000);
  assert.equal(calculate({...base, effP: 100}).residual, 0);
  assert.equal(calculate({...base, effD: 100}).residual, 0);
  assert.equal(calculate({...base, loss: 1e9}).base, 1.2e8);
});

test('rejects out-of-range values and names the field', () => {
  for (const [key, value] of [
    ['prob', 100.1], ['prob', -1], ['effP', 101], ['effP', -0.1],
    ['effD', 101], ['effD', -5], ['cost', -1], ['cost', 1e9 + 1],
    ['loss', 1e9 + 1], ['loss', -1],
  ]) {
    assert.throws(() => calculate({...base, [key]: value}),
      (error) => error.field === key && error.message.includes('допустимо'), `${key}=${value}`);
  }
});

test('rejects non-numbers and non-finite numbers', () => {
  for (const value of ['12', '', null, undefined, NaN, Infinity, -Infinity, {}]) {
    assert.throws(() => calculate({...base, prob: value}),
      (error) => error.field === 'prob' && error.message.includes('числом'));
  }
});

test('negative net effect gives negative ROSI', () => {
  const result = calculate({...base, cost: 100000});
  assert.ok(Math.abs(result.net - (24192 - 100000)) < 1e-8);
  assert.ok(result.rosi < 0);
  assert.ok(Math.abs(result.rosi - (24192 - 100000) / 1000) < 1e-8);
});

test('positive cost with zero saving gives ROSI of -100%', () => {
  const result = calculate({...base, effP: 0, effD: 0, cost: 5000});
  assert.equal(result.saving, 0);
  assert.equal(result.rosi, -100);
});
