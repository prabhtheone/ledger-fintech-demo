export const MAX_TRANSACTION_AMOUNT = 1_000_000;

function toPaise(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || Math.abs(amount) > Number.MAX_SAFE_INTEGER / 100) {
    throw new RangeError('Amount is outside the supported currency range.');
  }
  return Math.round(amount * 100);
}

function fromPaise(value) {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError('Currency arithmetic exceeded the safe integer range.');
  }
  return value / 100;
}

export function normalizeMoney(value) {
  return fromPaise(toPaise(value));
}

export function parseMoneyAmount(input, max = MAX_TRANSACTION_AMOUNT) {
  const raw = String(input ?? '').trim();
  if (!/^(?:\\d+(?:\\.\\d{1,2})?|\\.\\d{1,2})$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0 || value > max) return null;
  return normalizeMoney(value);
}

export function addMoney(left, right) {
  return fromPaise(toPaise(left) + toPaise(right));
}

export function subtractMoney(left, right) {
  return fromPaise(toPaise(left) - toPaise(right));
}

export function sumMoney(values) {
  return fromPaise(values.reduce((total, value) => total + toPaise(value), 0));
}

export function formatINR(value) {
  const normalized = normalizeMoney(Number(value) || 0);
  const hasPaise = Math.abs(toPaise(normalized) % 100) !== 0;
  return normalized.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

/** Expense budgets include debits only, never income or other credits. */
export function sumCategoryDebits(transactions, category, fromTimestamp = 0) {
  return sumMoney(transactions
    .filter(transaction => transaction.type === 'debit'
      && transaction.category === category
      && transaction.timestamp >= fromTimestamp)
    .map(transaction => transaction.amount));
}

export function exceedsBudget(currentSpend, budgetLimit, nextAmount) {
  return Math.round(currentSpend * 100) + Math.round(nextAmount * 100) > Math.round(budgetLimit * 100);
}
