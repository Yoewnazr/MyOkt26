"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createTransaction } from "@/lib/actions";
import {
  CATEGORIES_BY_TYPE,
  FINANCE_TYPES,
  FINANCE_TYPE_LABELS,
  todayInputValue,
} from "@/lib/finance-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { FinanceType } from "@/lib/types";

export function TransactionForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [type, setType] = useState<FinanceType>("expense");
  const [category, setCategory] = useState("Makanan");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayInputValue());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleTypeChange(next: FinanceType) {
    setType(next);
    setCategory(CATEGORIES_BY_TYPE[next][0]);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await createTransaction({
      type,
      category,
      amount: Number(amount),
      description: description.trim() || null,
      transactionDate: date,
    });

    setBusy(false);
    if (!res.success) {
      setError(res.error ?? "Failed to add transaction.");
      return;
    }

    onDone();
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {/* Type toggle */}
      <div className="grid grid-cols-2 gap-2">
        {FINANCE_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeChange(t)}
            className={cn(
              "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              type === t
                ? t === "income"
                  ? "border-transparent bg-status-done/15 text-status-done"
                  : "border-transparent bg-destructive/15 text-destructive"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {FINANCE_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="txn-amount">Amount (RM)</Label>
        <Input
          id="txn-amount"
          type="number"
          min={0}
          step="0.01"
          placeholder="0.00"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="txn-category">Category</Label>
        <Select
          id="txn-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES_BY_TYPE[type].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="txn-description">Description</Label>
        <Input
          id="txn-description"
          placeholder="e.g. Lunch with friends"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="txn-date">Date</Label>
        <Input
          id="txn-date"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full"
        disabled={busy || !Number(amount) || Number(amount) <= 0}
      >
        {busy ? <LoaderCircle className="animate-spin" /> : null}
        Add transaction
      </Button>
    </form>
  );
}
