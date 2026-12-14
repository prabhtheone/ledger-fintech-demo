import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePersistedState } from '../ledger-security.mjs';

function validState() {
  return {
    onboarded: false,
    profile: {
      name: '', phone: '', email: '', kyc: 'pending',
      monthlyIncome: 65000, dailyLimit: 50000, accountSuspended: false,
      notifyChannels: { sms: true, email: true, inApp: true },
    },
    wallet: { balance: 0, linkedBank: { name: 'Demo Bank', balance: 250000 } },
    transactions: [], budgets: [], goals: [], notifications: [],
    merchant: { businessName: '', sales: [] }, auditLog: [],
  };
}

test('restores a structurally valid demo state', () => {
  const state = validState();
  assert.deepEqual(parsePersistedState(JSON.stringify(state)), state);
});
test('rejects empty, malformed, and oversized storage values', () => {
  assert.equal(parsePersistedState(''), null);
  assert.equal(parsePersistedState('{broken'), null);
  assert.equal(parsePersistedState(' '.repeat(1_000_001)), null);
});
test('rejects missing required state sections', () => {
  const state = validState();
  delete state.wallet;
  assert.equal(parsePersistedState(JSON.stringify(state)), null);
});
test('rejects negative balances and invalid transaction amounts', () => {
  const state = validState();
  state.wallet.balance = -1;
  assert.equal(parsePersistedState(JSON.stringify(state)), null);
  const invalid = validState();
  invalid.transactions.push({
    id: 'txn_1', type: 'debit', category: 'Food', counterparty: 'Cafe',
    amount: -50, note: '', timestamp: Date.now(), status: 'success',
    flagged: false, flagReason: null, reviewed: false,
  });
  assert.equal(parsePersistedState(JSON.stringify(invalid)), null);
});
test('rejects unsupported categories and notification types', () => {
  const budget = validState();
  budget.budgets.push({ id: 'b1', category: 'Admin Override', limit: 500 });
  assert.equal(parsePersistedState(JSON.stringify(budget)), null);
  const notification = validState();
  notification.notifications.push({ id: 'n1', type: 'script', message: 'hello', timestamp: Date.now(), read: false });
  assert.equal(parsePersistedState(JSON.stringify(notification)), null);
});
test('rejects excessive collection sizes', () => {
  const state = validState();
  state.notifications = Array.from({ length: 2_001 }, (_, i) => ({
    id: `n${i}`, type: 'system', message: 'hello', timestamp: Date.now(), read: false,
  }));
  assert.equal(parsePersistedState(JSON.stringify(state)), null);
});
test('rejects non-finite and out-of-range numeric state', () => {
  const state = validState();
  state.profile.monthlyIncome = Number.MAX_VALUE;
  assert.equal(parsePersistedState(JSON.stringify(state)), null);
});
