"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DetailsAccordion } from "@/components/DetailsAccordion";
import { matchesQuery, SearchBar } from "@/components/SearchBar";
import { Card } from "@/components/ui";
import { cardGridClass, useCardView } from "@/components/ViewToggle";
import type { ComputedExpense } from "@/lib/calc";
import { money } from "@/lib/money";

export function ExpenseList({ expenses }: { expenses: ComputedExpense[] }) {
  const [query, setQuery] = useState("");
  const { view } = useCardView();
  const visible = useMemo(
    () =>
      expenses.filter((expense) =>
        matchesQuery(query, [
          expense.code,
          expense.description,
          expense.category,
          expense.location,
          expense.responsible,
          expense.bookingStatus,
          expense.paymentStatus,
          expense.confirmation,
          expense.bookingReference,
          expense.vendor,
          expense.notes,
        ]),
      ),
    [expenses, query],
  );

  return (
    <div className="space-y-4">
      <SearchBar value={query} onChange={setQuery} placeholder="Search expenses" label="Search expenses" />
      {visible.length === 0 ? <Card>No matching expenses.</Card> : null}
      <div className={cardGridClass(view)}>
      {visible.map((expense) => (
        <Card key={expense.id} subgrid topBar={paymentBar(expense.paymentStatus)}>
          <div className="px-4 pt-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{expense.code}</p>
                <h3 className="mt-1 font-bold text-navy">{expense.description}</h3>
              </div>
              <Link href={`/expenses/${expense.id}`} className="text-sm font-bold text-teal">
                Edit
              </Link>
            </div>
            <p className="mt-3 text-sm font-medium text-muted">Cost</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{money(expense.workingCost)}</p>
            <p className="mt-1 text-sm text-muted">Paid {money(expense.totalPaid)}</p>
            {expense.reviewFlag ? <p className="mt-3 rounded-xl bg-amber-bg px-3 py-2 text-sm">{expense.reviewFlag}</p> : null}
          </div>
          <DetailsAccordion>
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-muted">Category</span>
                <span className="text-right font-bold text-navy">{expense.category || "No category"}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-muted">Location</span>
                <span className="text-right font-bold text-navy">{expense.location || "No location"}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-muted">Booking</span>
                <span className="text-right font-bold text-navy">{expense.bookingStatus}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-muted">Payment</span>
                <span className="text-right font-bold text-navy">{expense.paymentStatus}</span>
              </div>
              {expense.confirmation.trim() ? (
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">Confirmation #</span>
                  <span className="text-right font-bold text-navy">{expense.confirmation}</span>
                </div>
              ) : null}
              {expense.bookingReference.trim() ? (
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">Booking Reference #</span>
                  <span className="text-right font-bold text-navy">{expense.bookingReference}</span>
                </div>
              ) : null}
              {expense.vendor.trim() ? (
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-muted">Vendor</span>
                  <span className="text-right font-bold text-navy">{expense.vendor}</span>
                </div>
              ) : null}
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Shares</p>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>Liz share</span>
                <span className="font-bold text-navy">{money(Number(expense.lizResponsibility ?? 0))}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span>Bryce share</span>
                <span className="font-bold text-navy">{money(Number(expense.bryceResponsibility ?? 0))}</span>
              </div>
            </div>
            {expense.notes.trim() ? (
              <div className="mt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Notes</p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-navy">{expense.notes}</p>
              </div>
            ) : null}
          </DetailsAccordion>
        </Card>
      ))}
      </div>
    </div>
  );
}

function paymentBar(status: string) {
  if (status === "Paid in Full") return "var(--bar-paid)";
  if (status === "Partially Paid") return "var(--bar-partial)";
  return "var(--bar-unpaid)";
}
