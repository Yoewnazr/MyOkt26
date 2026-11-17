import type { FinanceType } from "@/lib/types";

export const FINANCE_TYPES: FinanceType[] = ["income", "expense"];

export const FINANCE_TYPE_LABELS: Record<FinanceType, string> = {
  income: "Income",
  expense: "Expense",
};

/** Expense categories for a student allowance tracker. */
export const EXPENSE_CATEGORIES = [
  "Makanan",
  "Pengangkutan",
  "Buku & Nota",
  "Simpanan",
  "Lain-lain",
];

/** Income categories (allowance sources). */
export const INCOME_CATEGORIES = ["Elaun", "Lain-lain"];

/** Categories to offer in the quick-add form, keyed by transaction type. */
export const CATEGORIES_BY_TYPE: Record<FinanceType, string[]> = {
  income: INCOME_CATEGORIES,
  expense: EXPENSE_CATEGORIES,
};

/** Local "YYYY-MM" key for a Date. */
export function monthKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/** Returns the first day of the month for a "YYYY-MM" key. */
export function monthKeyToDate(key: string): Date {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, 1);
}

/** "2026-11" -> "November 2026" in the user's locale. */
export function monthLabel(key: string): string {
  return monthKeyToDate(key).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

/** Human-friendly transaction date, e.g. "17 Nov 2026". */
export function formatTransactionDate(value: string | null | undefined): string {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Currency formatting for Malaysian Ringgit (RM). */
export function formatMYR(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return `${sign}RM ${abs.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Convert a "YYYY-MM-DD" date string to an `<input type="date">` value. */
export function toDateInput(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 10);
}

/** Current local date as "YYYY-MM-DD" for date-input defaults. */
export function todayInputValue(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
