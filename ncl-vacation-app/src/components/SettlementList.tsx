"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DetailsAccordion } from "@/components/DetailsAccordion";
import { matchesQuery, SearchBar } from "@/components/SearchBar";
import { Card } from "@/components/ui";
import { cardGridClass, useCardView } from "@/components/ViewToggle";
import type { ComputedExpense, SettlementRow } from "@/lib/calc";
import { money } from "@/lib/money";

export function SettlementList({
  settlements,
  expenses,
}: {
  settlements: SettlementRow[];
  expenses: ComputedExpense[];
}) {
  const [query, setQuery] = useState("");
  const { view } = useCardView();
  const expenseById = useMemo(() => new Map(expenses.map((expense) => [expense.id, expense])), [expenses]);
  const visible = useMemo(
    () =>
      settlements.filter((settlement) => {
        const expense = expenseById.get(settlement.expenseId);
        return matchesQuery(query, [
          settlement.description,
          settlement.type,
          settlement.providedBy,
          settlement.notes,
          settlement.settledOn,
          settlement.amount,
          expense?.code,
          expense?.description,
        ]);
      }),
    [expenseById, query, settlements],
  );

  return (
    <div className="space-y-4">
      <SearchBar value={query} onChange={setQuery} placeholder="Search settlements" label="Search settlements" />
      {settlements.length === 0 ? <Card>No settlements yet.</Card> : null}
      {settlements.length > 0 && visible.length === 0 ? <Card>No matching settlements.</Card> : null}
      <div className={cardGridClass(view)}>
      {visible.map((settlement) => {
        const expense = expenseById.get(settlement.expenseId);
        return (
          <Card key={settlement.id} subgrid>
            <div className="px-4 pt-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{settlement.providedBy}</p>
                  <h3 className="mt-1 font-bold text-navy">{settlement.description || settlement.type}</h3>
                </div>
                <Link href={`/settlements/${settlement.id}`} className="text-sm font-bold text-teal">
                  Edit
                </Link>
              </div>
              <p className="mt-3 text-sm font-medium text-muted">Amount</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{money(Number(settlement.amount))}</p>
            </div>
            <DetailsAccordion>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">Date</span>
                  <span className="text-right font-bold text-navy">{settlement.settledOn || "No date"}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">Type</span>
                  <span className="text-right font-bold text-navy">{settlement.type}</span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">Expense</span>
                  <span className="text-right font-bold text-navy">
                    {expense ? `${expense.code} · ${expense.description}` : "Expense missing"}
                  </span>
                </div>
              </div>
            </DetailsAccordion>
          </Card>
        );
      })}
      </div>
    </div>
  );
}
