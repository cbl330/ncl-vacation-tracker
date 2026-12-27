import Link from "next/link";
import { Card, Kpi, SectionTitle } from "@/components/ui";
import { expenseDebt, settlementApplies, type ComputedExpense, type SettlementRow } from "@/lib/calc";
import { money, num } from "@/lib/money";
import { loadTrip } from "@/lib/trip";

export default async function BalancesPage() {
  const trip = await loadTrip();
  const settlementsByExpense = groupSettlements(trip.settlements);
  const debtItems = trip.expenses
    .map((expense) => ({ expense, debt: expenseDebt(expense), settlements: settlementsByExpense.get(expense.id) ?? [] }))
    .filter((row) => row.debt || row.settlements.length > 0);
  const stillOwed = debtItems.filter((row) => (row.debt?.remaining ?? 0) > 0);
  const settled = debtItems.filter((row) => row.debt && row.debt.original > 0 && row.debt.remaining === 0);
  const unappliedOnly = debtItems.filter((row) => !row.debt && row.settlements.length > 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle className="">Who owes whom</SectionTitle>
        <Link href="/" className="text-sm font-bold text-teal">
          Dashboard
        </Link>
      </div>

      <Card className="bg-sand">
        <p className="text-sm font-medium text-muted">
          {trip.totals.remainingLizOwesBryce === 0 && trip.totals.remainingBryceOwesLiz === 0
            ? "All settled"
            : trip.totals.net === 0
              ? "Even"
              : trip.totals.net < 0
                ? "Bryce owes Liz"
                : "Liz owes Bryce"}
        </p>
        <p className="mt-1 text-4xl font-bold tracking-tight text-navy">
          {trip.totals.remainingLizOwesBryce === 0 && trip.totals.remainingBryceOwesLiz === 0
            ? "Neither person owes the other"
            : trip.totals.net === 0
              ? "Opposing balances cancel out"
              : money(Math.abs(trip.totals.net))}
        </p>
        <p className="mt-2 text-sm text-muted">{trip.totals.settleText}</p>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Bryce still owes Liz" value={money(trip.totals.remainingBryceOwesLiz)} />
        <Kpi label="Liz still owes Bryce" value={money(trip.totals.remainingLizOwesBryce)} />
        <Kpi label="Bryce settled with Liz" value={money(trip.totals.settledTowardBryce)} />
        <Kpi label="Liz settled with Bryce" value={money(trip.totals.settledTowardLiz)} />
      </div>

      <BalanceSection
        title="Still owed"
        empty="No vacation items are still owed."
        items={stillOwed}
      />
      <BalanceSection
        title="Settled"
        empty="No vacation items have been fully settled yet."
        items={settled}
      />
      {unappliedOnly.length > 0 ? (
        <BalanceSection
          title="Settlements with no current debt"
          empty=""
          items={unappliedOnly}
        />
      ) : null}
    </div>
  );
}

function BalanceSection({
  title,
  empty,
  items,
}: {
  title: string;
  empty: string;
  items: {
    expense: ComputedExpense;
    debt: ReturnType<typeof expenseDebt>;
    settlements: SettlementRow[];
  }[];
}) {
  return (
    <div className="space-y-3">
      <SectionTitle className="">{title}</SectionTitle>
      {items.length === 0 ? <Card>{empty}</Card> : null}
      {items.map(({ expense, debt, settlements }) => (
        <Card key={expense.id}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{expense.code}</p>
              <h3 className="mt-1 font-bold text-navy">{expense.description}</h3>
            </div>
            <Link href={`/expenses/${expense.id}`} className="text-sm font-bold text-teal">
              Edit
            </Link>
          </div>
          <p className="mt-3 text-sm font-medium text-muted">Cost</p>
          <p className="mt-1 text-3xl font-bold tracking-tight text-navy">{money(expense.workingCost)}</p>
          <p className="mt-2 text-sm font-bold text-navy">
            {debt
              ? debt.remaining > 0
                ? `${debt.debtor} still owes ${debt.creditor} ${money(debt.remaining)}`
                : `${debt.debtor} settled ${money(debt.original)} with ${debt.creditor}`
              : "No current vacation debt"}
          </p>
          <div className="mt-4 max-w-md space-y-2">
            <Row label="Liz share" value={money(num(expense.lizResponsibility))} />
            <Row label="Bryce share" value={money(num(expense.bryceResponsibility))} />
            <Row label="Liz paid" value={money(num(expense.lizPaid))} />
            <Row label="Bryce paid" value={money(num(expense.brycePaid))} />
            {debt ? <Row label="Original debt" value={`${debt.debtor} owed ${debt.creditor} ${money(debt.original)}`} /> : null}
            {debt ? <Row label="Settled" value={money(debt.settled)} /> : null}
            {debt ? (
              <Row
                label="Still owed"
                value={debt.remaining > 0 ? `${debt.debtor} owes ${debt.creditor} ${money(debt.remaining)}` : "Settled"}
              />
            ) : null}
          </div>
          {settlements.length > 0 ? (
            <div className="mt-4 max-w-md space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Settlements</p>
              {settlements.map((settlement) => {
                const applied = settlementApplies(expense, settlement);
                return (
                  <div key={settlement.id} className="flex items-baseline justify-between gap-3 text-sm">
                    <span>
                      {settlement.description || settlement.type} · {settlement.providedBy}
                      {applied ? "" : " · not applied"}
                    </span>
                    <span className="font-bold text-navy">{money(num(settlement.amount))}</span>
                  </div>
                );
              })}
            </div>
          ) : null}
          {expense.reviewFlag ? (
            <p className="mt-3 rounded-xl bg-amber-bg px-3 py-2 text-sm">{expense.reviewFlag}</p>
          ) : null}
        </Card>
      ))}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right font-bold text-navy">{value}</span>
    </div>
  );
}

function groupSettlements(settlements: SettlementRow[]) {
  const grouped = new Map<number, SettlementRow[]>();
  for (const settlement of settlements) {
    const rows = grouped.get(settlement.expenseId) ?? [];
    rows.push(settlement);
    grouped.set(settlement.expenseId, rows);
  }
  return grouped;
}
