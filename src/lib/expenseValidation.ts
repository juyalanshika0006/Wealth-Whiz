import type { Expense } from "@/lib/mockData";

export function sanitizeExpenses(input: Expense[]): Expense[] {
  const today = new Date().toISOString().slice(0, 10);
  return input.filter((expense) => {
    if (!expense) return false;
    if (!expense.date || expense.date > today) return false;
    if (!Number.isFinite(expense.amount) || expense.amount <= 0) return false;
    if (!expense.category || !expense.description) return false;
    return true;
  });
}

