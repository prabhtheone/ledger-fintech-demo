import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_TRANSACTION_AMOUNT,
  addMoney,
  exceedsBudget,
  formatINR,
  normalizeMoney,
  parseMoneyAmount,
  subtractMoney,
  sumCategoryDebits,
  sumMoney,
} from '../ledger-finance.mjs';

test('parses rupee amounts with up to two decimal places', () => {
  assert.equal(parseMoneyAmount('100.50'), 100.5);
  assert.equal(parseMoneyAmount('0.10'), 0.1);
  assert.equal(parseMoneyAmount('.10'), 0.1);
  assert.equal(parseMoneyAmount('100'), 100);
});

test('rejects invalid, negative, zero, over-precision and over-limit amounts', () => {
  for (const value of ['', '0', '-1', '1.001', '1e3', 'NaN', 'Infinity', '1000000.01']) {
    assert.equal(parseMoneyAmount(value), null, `Expected ${value} to be rejected`);
  }
  assert.equal(parseMoneyAmount(String(MAX_TRANSACTION_AMOUNT + 1)), null);
});

test('performs paise-safe arithmetic without floating-point drift', () => {
  assert.equal(addMoney(0.1, 0.2), 0.3);
  assert.equal(subtractMoney(100.5, 0.1), 100.4);
  assert.equal(sumMoney([0.1, 0.2, 0.3]), 0.6);
  assert.equal(normalizeMoney(100.509), 100.51);
});

test('formats fractional rupees with two visible paise digits', () => {
  assert.match(formatINR(0.1), /0\\.10$/);
  assert.match(formatINR(100.5), /100\\.50$/);
  assert.match(formatINR(100), /100$/);
});

test('monthly budgets sum debit transactions and recalculate after recategorization', () => {
  const now = Date.now();
  const transactions = [
    { type: 'debit', category: 'Food', amount: 10.25, timestamp: now },
    { type: 'debit', category: 'Bills', amount: 5.5, timestamp: now },
    { type: 'credit', category: 'Food', amount: 5000, timestamp: now },
  ];
  assert.equal(sumCategoryDebits(transactions, 'Food'), 10.25);
  const moved = transactions.map((transaction, index) =>
    index === 0 ? { ...transaction, category: 'Bills' } : transaction);
  assert.equal(sumCategoryDebits(moved, 'Food'), 0);
  assert.equal(sumCategoryDebits(moved, 'Bills'), 15.75);
});

test('budget enforcement compares exact paise', () => {
  assert.equal(exceedsBudget(2999.5, 3000, 0.5), false);
  assert.equal(exceedsBudget(2999.5, 3000, 0.51), true);
  assert.equal(exceedsBudget(3000, 3000, 0.01), true);
});
