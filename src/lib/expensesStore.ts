import { useEffect, useState } from "react";
import { expenses as seedExpenses, type Expense } from "@/lib/mockData";
import { getOnboardingProfile } from "@/lib/onboarding";
import { buildPersonaExpenses } from "@/lib/personaExperience";

const EXPENSES_STORAGE_KEY_PREFIX = "wealthwise.expenses";
const EXPENSES_UPDATED_EVENT = "wealthwise:expenses-updated";

function sortByDateDesc(list: Expense[]): Expense[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

function getExpensesStorageKey(): string {
  const profile = getOnboardingProfile();
  if (!profile) {
    return `${EXPENSES_STORAGE_KEY_PREFIX}.guest`;
  }

  const normalizedName = profile.fullName.trim().toLowerCase().replace(/\s+/g, "-");
  return `${EXPENSES_STORAGE_KEY_PREFIX}.${profile.role}.${normalizedName || "user"}`;
}

export function getStoredExpenses(): Expense[] {
  const key = getExpensesStorageKey();
  const raw = localStorage.getItem(key);
  if (!raw) {
    const profile = getOnboardingProfile();
    if (profile) {
      const seeded = sortByDateDesc(buildPersonaExpenses(profile));
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    return sortByDateDesc(seedExpenses);
  }

  try {
    const parsed = JSON.parse(raw) as Expense[];
    return sortByDateDesc(parsed);
  } catch {
    return sortByDateDesc(seedExpenses);
  }
}

export function saveStoredExpenses(list: Expense[]): void {
  const sorted = sortByDateDesc(list);
  localStorage.setItem(getExpensesStorageKey(), JSON.stringify(sorted));
  window.dispatchEvent(new Event(EXPENSES_UPDATED_EVENT));
}

export function useExpenses() {
  const [expenseList, setExpenseList] = useState<Expense[]>(() => getStoredExpenses());

  useEffect(() => {
    const sync = () => setExpenseList(getStoredExpenses());
    window.addEventListener(EXPENSES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EXPENSES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addExpense = (expense: Expense) => {
    const next = [expense, ...expenseList];
    setExpenseList(sortByDateDesc(next));
    saveStoredExpenses(next);
  };

  return { expenseList, addExpense, setExpenseList };
}
