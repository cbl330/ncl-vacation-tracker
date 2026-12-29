"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { saveBookingVendor } from "@/app/actions";
import { matchesQuery, SearchBar } from "@/components/SearchBar";
import { Card, Field } from "@/components/ui";
import { cardGridClass, useCardView } from "@/components/ViewToggle";
import type { ComputedExpense } from "@/lib/calc";

export function BookingList({ expenses }: { expenses: ComputedExpense[] }) {
  const [query, setQuery] = useState("");
  const { view } = useCardView();
  const bookings = useMemo(
    () => expenses.filter((expense) => expense.confirmation.trim() || expense.bookingReference.trim()),
    [expenses],
  );
  const visible = useMemo(
    () =>
      bookings.filter((expense) =>
        matchesQuery(query, [
          expense.code,
          expense.description,
          expense.confirmation,
          expense.bookingReference,
          expense.vendor,
        ]),
      ),
    [bookings, query],
  );

  return (
    <div className="space-y-4">
      <SearchBar value={query} onChange={setQuery} placeholder="Search bookings" label="Search bookings" />
      {bookings.length === 0 ? <Card>No bookings yet. Add a confirmation or booking number on an expense.</Card> : null}
      {bookings.length > 0 && visible.length === 0 ? <Card>No matching bookings.</Card> : null}
      <div className={cardGridClass(view)}>
      {visible.map((expense) => (
        <Card key={expense.id} className="h-full">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{expense.code}</p>
              <h3 className="mt-1 font-bold text-navy">{expense.description}</h3>
            </div>
            <Link href={`/expenses/${expense.id}`} className="text-sm font-bold text-teal">
              Edit expense
            </Link>
          </div>
          <div className="mt-4 space-y-2">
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
          </div>
          <form
            action={saveBookingVendor}
            className={view === "list" ? "mt-4 grid gap-3 md:grid-cols-[1fr_auto] md:items-end" : "mt-4 grid gap-3"}
          >
            <input type="hidden" name="id" value={expense.id} />
            <Field label="Vendor" name="vendor" defaultValue={expense.vendor} />
            <button className="btn" type="submit">
              Save vendor
            </button>
          </form>
        </Card>
      ))}
      </div>
    </div>
  );
}
