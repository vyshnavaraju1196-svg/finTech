export type Transaction = {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'expense' | 'income' | 'transfer';
  category: string;
  currency: string;
  notes?: string;
  reviewed?: boolean;
  source?: string;
};

export type Budget = { id: string; category: string; monthlyLimit: number; month: string };
export type Goal = { id: string; name: string; targetAmount: number; currentAmount: number; targetDate?: string; notes?: string };

const txKey = 'finsight.transactions';
const budgetKey = 'finsight.budgets';
const goalKey = 'finsight.goals';
const settingKey = 'finsight.settings';

export const sampleTransactions: Transaction[] = [
  { id: 'demo-1', date: '2025-04-02', description: 'Northstar Market', amount: 84.32, type: 'expense', category: 'Groceries', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-2', date: '2025-04-03', description: 'Harborline Coffee', amount: 6.75, type: 'expense', category: 'Dining', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-3', date: '2025-04-05', description: 'April payroll', amount: 3820, type: 'income', category: 'Income', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-4', date: '2025-04-06', description: 'Lumen Electric', amount: 118.2, type: 'expense', category: 'Utilities', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-5', date: '2025-04-08', description: 'Cityline Transit', amount: 42, type: 'expense', category: 'Transport', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-6', date: '2025-04-10', description: 'Oakhill Pharmacy', amount: 31.48, type: 'expense', category: 'Health', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-7', date: '2025-04-12', description: 'Sable & Co.', amount: 74.9, type: 'expense', category: 'Shopping', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-8', date: '2025-04-14', description: 'Pinecrest Housing', amount: 1290, type: 'expense', category: 'Housing', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-9', date: '2025-04-17', description: 'Northstar Market', amount: 66.18, type: 'expense', category: 'Groceries', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-10', date: '2025-04-20', description: 'Cedar & Stone', amount: 38.5, type: 'expense', category: 'Dining', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-11', date: '2025-04-22', description: 'April payroll', amount: 3820, type: 'income', category: 'Income', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-12', date: '2025-04-24', description: 'Cloudline Internet', amount: 64.99, type: 'expense', category: 'Utilities', currency: 'USD', source: 'fictional-demo' },
  { id: 'demo-13', date: '2025-04-27', description: 'Juniper Books', amount: 28, type: 'expense', category: 'Shopping', currency: 'USD', source: 'fictional-demo' },
];

export function loadTransactions(): Transaction[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(txKey) ?? 'null');
    return Array.isArray(parsed) ? parsed : sampleTransactions;
  } catch { return sampleTransactions; }
}
export function saveTransactions(value: Transaction[]) { localStorage.setItem(txKey, JSON.stringify(value)); }
export function loadBudgets(): Budget[] {
  try { const parsed = JSON.parse(localStorage.getItem(budgetKey) ?? 'null'); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}
export function saveBudgets(value: Budget[]) { localStorage.setItem(budgetKey, JSON.stringify(value)); }
export function loadGoals(): Goal[] {
  try { const parsed = JSON.parse(localStorage.getItem(goalKey) ?? 'null'); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}
export function saveGoals(value: Goal[]) { localStorage.setItem(goalKey, JSON.stringify(value)); }
export function loadSettings(): { currency: string; theme: 'dark' | 'light' } {
  try { return { currency: 'USD', theme: 'dark', ...JSON.parse(localStorage.getItem(settingKey) ?? '{}') }; } catch { return { currency: 'USD', theme: 'dark' }; }
}
export function saveSettings(value: { currency: string; theme: 'dark' | 'light' }) { localStorage.setItem(settingKey, JSON.stringify(value)); }
export function clearWorkspace() { [txKey, budgetKey, goalKey, settingKey].forEach((key) => localStorage.removeItem(key)); }
export function makeId(prefix = 'item') { return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

export function money(value: number, currency = 'USD') {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(value); }
  catch { return `${currency} ${value.toFixed(2)}`; }
}
export function compactMoney(value: number, currency = 'USD') {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(value); }
  catch { return `${currency} ${Math.round(value)}`; }
}
export function dateLabel(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(year, month - 1, day));
}
export function monthLabel(value: string) {
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(new Date(year, month - 1, 1));
}
export function activeExpenses(transactions: Transaction[]) { return transactions.filter((item) => item.type === 'expense'); }
export function summarize(transactions: Transaction[], currency: string) {
  const expenses = activeExpenses(transactions);
  const income = transactions.filter((item) => item.type === 'income');
  const categories = Object.entries(expenses.reduce<Record<string, number>>((acc, item) => { acc[item.category] = (acc[item.category] ?? 0) + item.amount; return acc; }, {})).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount).slice(0, 30);
  const months = Object.entries(transactions.reduce<Record<string, { income: number; expenses: number }>>((acc, item) => {
    const month = item.date.slice(0, 7); acc[month] ??= { income: 0, expenses: 0 };
    if (item.type === 'income') acc[month].income += item.amount; else if (item.type === 'expense') acc[month].expenses += item.amount; return acc;
  }, {})).sort(([a], [b]) => a.localeCompare(b)).map(([month, values]) => ({ month, ...values }));
  const merchants = Object.entries(expenses.reduce<Record<string, { amount: number; count: number }>>((acc, item) => { acc[item.description] ??= { amount: 0, count: 0 }; acc[item.description].amount += item.amount; acc[item.description].count += 1; return acc; }, {})).map(([merchant, values]) => ({ merchant, ...values })).sort((a, b) => b.amount - a.amount).slice(0, 20);
  const days = Object.entries(expenses.reduce<Record<string, number>>((acc, item) => { acc[item.date] = (acc[item.date] ?? 0) + item.amount; return acc; }, {})).map(([date, amount]) => ({ date, amount })).sort((a, b) => b.amount - a.amount).slice(0, 20);
  const dates = transactions.map((item) => item.date).sort();
  return { currency, dateRange: dates.length ? `${dates[0]} to ${dates[dates.length - 1]}` : 'No dates available', totalIncome: income.reduce((sum, item) => sum + item.amount, 0), totalExpenses: expenses.reduce((sum, item) => sum + item.amount, 0), netCashFlow: income.reduce((sum, item) => sum + item.amount, 0) - expenses.reduce((sum, item) => sum + item.amount, 0), transactionCount: transactions.length, categories, monthlyTotals: months, topMerchants: merchants, topSpendingDays: days };
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let field = ''; let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"' && text[i + 1] === '"' && quoted) { field += '"'; i += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(field.trim()); field = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) { if (field || row.length) { row.push(field.trim()); rows.push(row); row = []; field = ''; } }
    else field += char;
  }
  if (field || row.length) { row.push(field.trim()); rows.push(row); }
  return rows;
}
export function csvForTransactions(transactions: Transaction[]) {
  const header = ['date', 'description', 'amount', 'type', 'category', 'currency', 'notes'];
  return [header.join(','), ...transactions.map((item) => header.map((key) => `"${String(item[key as keyof Transaction] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n');
}