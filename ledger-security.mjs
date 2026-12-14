const MAX_SERIALIZED_STATE_LENGTH = 1_000_000;
const MAX_COLLECTION_ITEMS = 2_000;
const MAX_MONEY = 1_000_000_000;
const MAX_BALANCE = 1_000_000_000_000;

const CATEGORIES = new Set([
  'Income', 'Add Money', 'Transfers', 'Shopping', 'Food', 'Bills',
  'Merchant Sale', 'Refund', 'Goal Contribution', 'Other',
]);
const BUDGET_CATEGORIES = new Set(['Food', 'Shopping', 'Bills', 'Transfers']);
const NOTIFICATION_TYPES = new Set(['system', 'credit', 'debit', 'alert', 'goal']);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function isText(value, maxLength) {
  return typeof value === 'string' && value.length <= maxLength;
}
function isNumberInRange(value, min, max) {
  return Number.isFinite(value) && value >= min && value <= max;
}
function isTimestamp(value) {
  return isNumberInRange(value, 1, Number.MAX_SAFE_INTEGER);
}
function isTransaction(value) {
  return isRecord(value)
    && isText(value.id, 120) && value.id.length > 0
    && (value.type === 'credit' || value.type === 'debit')
    && CATEGORIES.has(value.category)
    && isText(value.counterparty, 160)
    && isNumberInRange(value.amount, 0.01, MAX_MONEY)
    && isText(value.note, 500)
    && isTimestamp(value.timestamp)
    && value.status === 'success'
    && typeof value.flagged === 'boolean'
    && (value.flagReason === null || isText(value.flagReason, 500))
    && typeof value.reviewed === 'boolean';
}
function isBudget(value) {
  return isRecord(value)
    && isText(value.id, 120) && value.id.length > 0
    && BUDGET_CATEGORIES.has(value.category)
    && isNumberInRange(value.limit, 0.01, MAX_MONEY);
}
function isGoal(value) {
  return isRecord(value)
    && isText(value.id, 120) && value.id.length > 0
    && isText(value.name, 120) && value.name.trim().length > 0
    && isNumberInRange(value.target, 0.01, MAX_MONEY)
    && isNumberInRange(value.current, 0, MAX_BALANCE)
    && (value.deadline === null || isTimestamp(value.deadline));
}
function isNotification(value) {
  return isRecord(value)
    && isText(value.id, 120) && value.id.length > 0
    && NOTIFICATION_TYPES.has(value.type)
    && isText(value.message, 2_000)
    && isTimestamp(value.timestamp)
    && typeof value.read === 'boolean';
}
function isSale(value) {
  return isRecord(value)
    && isText(value.id, 120) && value.id.length > 0
    && isText(value.customerName, 120)
    && isNumberInRange(value.amount, 0.01, MAX_MONEY)
    && isTimestamp(value.timestamp)
    && typeof value.refunded === 'boolean';
}
function isAuditEntry(value) {
  return isRecord(value)
    && isText(value.id, 120) && value.id.length > 0
    && isText(value.action, 1_000)
    && isTimestamp(value.timestamp);
}
function isBoundedArray(value, validator) {
  return Array.isArray(value) && value.length <= MAX_COLLECTION_ITEMS && value.every(validator);
}

/**
 * localStorage is controlled by the browser user and is never authoritative.
 * This protects the demo UI from malformed saved data; it is not an auth,
 * authorization, or server-side financial-validation boundary.
 */
export function parsePersistedState(raw) {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_SERIALIZED_STATE_LENGTH) return null;
  let state;
  try { state = JSON.parse(raw); } catch { return null; }

  if (!isRecord(state)
    || typeof state.onboarded !== 'boolean'
    || !isRecord(state.profile)
    || !isRecord(state.profile.notifyChannels)
    || !isText(state.profile.name, 120)
    || !isText(state.profile.phone, 40)
    || !isText(state.profile.email, 254)
    || !['pending', 'verified'].includes(state.profile.kyc)
    || !isNumberInRange(state.profile.monthlyIncome, 0, MAX_MONEY)
    || !isNumberInRange(state.profile.dailyLimit, 0, MAX_MONEY)
    || typeof state.profile.accountSuspended !== 'boolean'
    || typeof state.profile.notifyChannels.sms !== 'boolean'
    || typeof state.profile.notifyChannels.email !== 'boolean'
    || typeof state.profile.notifyChannels.inApp !== 'boolean'
    || !isRecord(state.wallet)
    || !isNumberInRange(state.wallet.balance, 0, MAX_BALANCE)
    || !isRecord(state.wallet.linkedBank)
    || !isText(state.wallet.linkedBank.name, 120)
    || !isNumberInRange(state.wallet.linkedBank.balance, 0, MAX_BALANCE)
    || !isBoundedArray(state.transactions, isTransaction)
    || !isBoundedArray(state.budgets, isBudget)
    || !isBoundedArray(state.goals, isGoal)
    || !isBoundedArray(state.notifications, isNotification)
    || !isRecord(state.merchant)
    || !isText(state.merchant.businessName, 120)
    || !isBoundedArray(state.merchant.sales, isSale)
    || !isBoundedArray(state.auditLog, isAuditEntry)) return null;
  return state;
}
