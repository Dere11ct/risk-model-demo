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
