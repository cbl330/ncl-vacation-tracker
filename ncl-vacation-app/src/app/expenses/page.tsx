import Link from "next/link";
import { DetailsAccordion } from "@/components/DetailsAccordion";
import { Card, SectionTitle } from "@/components/ui";
import { money } from "@/lib/money";
import { loadTrip } from "@/lib/trip";

export default async function ExpensesPage() {
  const trip = await loadTrip();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle>Vacation expenses</SectionTitle>
        <Link href="/expenses/new" className="btn text-sm">
          Add expense
        </Link>
      </div>
      {trip.expenses.map((expense) => (
        <Card key={expense.id} topBar={paymentBar(expense.paymentStatus)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{expense.code}</p>
              <h3 className="mt-1 font-bold text-navy">{expense.description}</h3>
            </div>
            <Link href={`/expenses/${expense.id}`} className="text-sm font-bold text-teal">
              Edit
            </Link>
          </div>
          <p className="mt-3 text-sm font-medium text-muted">Working cost</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{money(expense.workingCost)}</p>
          <p className="mt-1 text-sm text-muted">Paid {money(expense.totalPaid)}</p>
          {expense.reviewFlag ? <p className="mt-3 rounded-xl bg-amber-bg px-3 py-2 text-sm">{expense.reviewFlag}</p> : null}
          <DetailsAccordion>
            <div className="max-w-md space-y-2">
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
            </div>
            <div className="mt-4 max-w-md space-y-2">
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
          </DetailsAccordion>
        </Card>
      ))}
    </div>
  );
}

function paymentBar(status: string) {
  if (status === "Paid in Full") return "var(--bar-paid)";
  if (status === "Partially Paid") return "var(--bar-partial)";
  return "var(--bar-unpaid)";
}
