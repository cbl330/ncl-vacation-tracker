import Link from "next/link";
import { DetailsAccordion } from "@/components/DetailsAccordion";
import { Card, SectionTitle } from "@/components/ui";
import { money } from "@/lib/money";
import { loadTrip } from "@/lib/trip";

export default async function SettlementsPage() {
  const trip = await loadTrip();
  const expenseById = new Map(trip.expenses.map((expense) => [expense.id, expense]));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle>Settlements</SectionTitle>
        <Link href="/settlements/new" className="btn text-sm">
          Add settlement
        </Link>
      </div>
      <Card className="bg-sand">
        <p className="text-sm">
          A settlement pays down one vacation expense. Groceries, gas, and cash paybacks do not create their own debts.
        </p>
      </Card>
      {trip.settlements.length === 0 ? <Card>No settlements yet.</Card> : null}
      {trip.settlements.map((settlement) => {
        const expense = expenseById.get(settlement.expenseId);
        return (
          <Card key={settlement.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{settlement.providedBy}</p>
                <h3 className="mt-1 font-bold text-navy">{settlement.description || settlement.type}</h3>
              </div>
              <Link href={`/settlements/${settlement.id}`} className="text-sm font-bold text-teal">
                Edit
              </Link>
            </div>
            <p className="mt-3 text-sm font-medium text-muted">Amount</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{money(Number(settlement.amount))}</p>
            <DetailsAccordion>
              <div className="max-w-md space-y-2">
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
  );
}
