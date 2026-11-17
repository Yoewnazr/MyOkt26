"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Plus,
  Scale,
  Trash2,
  Wallet,
} from "lucide-react";

import { formatMYR, formatTransactionDate, monthLabel } from "@/lib/finance-meta";
import { deleteTransaction } from "@/lib/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/badges";
import { cn } from "@/lib/utils";
import type { FinanceTransaction } from "@/lib/types";
import { TransactionForm } from "@/components/finance/transaction-form";

interface FinanceViewProps {
  transactions: FinanceTransaction[];
  months: string[];
  currentMonthKey: string;
}

type TypeFilter = "all" | "income" | "expense";

export function FinanceView({
  transactions,
  months,
  currentMonthKey,
}: FinanceViewProps) {
  const [month, setMonth] = useState(
    months.includes(currentMonthKey) ? currentMonthKey : (months[0] ?? currentMonthKey)
  );
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [showAdd, setShowAdd] = useState(false);

  const monthTransactions = useMemo(
    () =>
      transactions.filter(
        (t) => t.transaction_date && t.transaction_date.slice(0, 7) === month
      ),
    [transactions, month]
  );

  const visible = monthTransactions.filter(
    (t) => typeFilter === "all" || t.type === typeFilter
  );

  const income = monthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const expense = monthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.max(0, (balance / income) * 100) : 0;

  // Top expense categories for the selected month.
  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of monthTransactions) {
      if (t.type !== "expense") continue;
      map.set(t.category, (map.get(t.category) ?? 0) + Number(t.amount || 0));
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [monthTransactions]);

  const maxCategory = categoryTotals[0]?.[1] ?? 0;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Finance</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your private allowance and expense tracker — never shared with your
            team.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowAdd(true)}>
          <Plus /> Add transaction
        </Button>
      </div>

      {/* Month + type filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="w-auto min-w-44"
          aria-label="Select month"
        >
          {months.length === 0 ? (
            <option value={currentMonthKey}>{monthLabel(currentMonthKey)}</option>
          ) : (
            months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))
          )}
        </Select>

        <div className="flex rounded-md border border-border p-0.5">
          {(["all", "income", "expense"] as TypeFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTypeFilter(f)}
              className={cn(
                "rounded px-3 py-1 text-xs font-medium capitalize transition-colors",
                typeFilter === f
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Income"
          value={formatMYR(income)}
          icon={ArrowUpRight}
          accent="text-status-done"
        />
        <SummaryCard
          label="Expenses"
          value={formatMYR(expense)}
          icon={ArrowDownRight}
          accent="text-destructive"
        />
        <SummaryCard
          label="Net balance"
          value={formatMYR(balance)}
          icon={Scale}
          accent={balance >= 0 ? "text-status-done" : "text-destructive"}
        />
        <SummaryCard
          label="Savings rate"
          value={`${Math.round(savingsRate)}%`}
          icon={PiggyBank}
          accent="text-status-progress"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Transaction log */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>
              {monthLabel(month)} · {visible.length} record
              {visible.length === 1 ? "" : "s"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {visible.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No transactions"
                description="Nothing recorded for this month and filter yet."
                action={
                  <Button size="sm" onClick={() => setShowAdd(true)}>
                    <Plus /> Add transaction
                  </Button>
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {visible.map((t) => (
                  <TransactionRow key={t.id} transaction={t} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Category breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Top expenses</CardTitle>
            <CardDescription>
              Category breakdown for {monthLabel(month)}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {categoryTotals.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No expenses recorded this month.
              </p>
            ) : (
              categoryTotals.map(([category, total]) => (
                <div key={category}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="truncate font-medium">{category}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {formatMYR(total)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-chart-5"
                      style={{
                        width: `${maxCategory > 0 ? (total / maxCategory) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add transaction</DialogTitle>
            <DialogDescription>
              Quickly record income or an expense.
            </DialogDescription>
          </DialogHeader>
          <TransactionForm onDone={() => setShowAdd(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  icon: typeof Wallet;
  accent: string;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className={cn("size-4", accent)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
      </CardContent>
    </Card>
  );
}

function TransactionRow({ transaction }: { transaction: FinanceTransaction }) {
  const [busy, setBusy] = useState(false);
  const isIncome = transaction.type === "income";

  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full",
            isIncome
              ? "bg-status-done/15 text-status-done"
              : "bg-destructive/15 text-destructive"
          )}
        >
          {isIncome ? (
            <ArrowUpRight className="size-4" />
          ) : (
            <ArrowDownRight className="size-4" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {transaction.description || transaction.category}
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="px-1.5 py-0 text-[11px]">
              {transaction.category}
            </Badge>
            <span>{formatTransactionDate(transaction.transaction_date)}</span>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            "text-sm font-semibold",
            isIncome ? "text-status-done" : "text-destructive"
          )}
        >
          {isIncome ? "+" : "−"}
          {formatMYR(Number(transaction.amount || 0))}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="size-7 p-0 text-destructive hover:text-destructive"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await deleteTransaction({ transactionId: transaction.id });
            setBusy(false);
          }}
          aria-label={`Delete ${transaction.description || transaction.category}`}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </li>
  );
}

