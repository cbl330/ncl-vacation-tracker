import { saveTripSettings } from "@/app/actions";
import { Bar, Card, Field, Kpi, SectionTitle } from "@/components/ui";
import { money } from "@/lib/money";
import { categoryPaid, categorySpend, listOf, loadTrip } from "@/lib/trip";

export default async function DashboardPage() {
  const trip = await loadTrip();
  const categories = listOf(trip.lists, "category");

  return (
    <div className="space-y-5">
      <Card>
        <SectionTitle>Budget inputs</SectionTitle>
        <form action={saveTripSettings} className="grid gap-3 md:grid-cols-2">
          <Field label="Trip name" name="tripName" defaultValue={trip.settings.tripName} />
          <Field label="Overall vacation budget" name="overallBudget" type="number" step="0.01" defaultValue={trip.settings.overallBudget} />
          <Field label="Liz vacation budget" name="lizBudget" type="number" step="0.01" defaultValue={trip.settings.lizBudget} />
          <Field label="Bryce vacation budget" name="bryceBudget" type="number" step="0.01" defaultValue={trip.settings.bryceBudget} />
          <button className="btn md:col-span-2" type="submit">
            Save budgets
          </button>
        </form>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi label="Estimated trip cost" value={money(trip.totals.estimated)} />
        <Kpi label="Actual trip cost" value={money(trip.totals.actual)} />
        <Kpi label="Current expected cost" value={money(trip.totals.current)} />
        <Kpi label="Paid to vendors" value={money(trip.totals.paid)} />
        <Kpi label="Still due to vendors" value={money(trip.totals.due)} />
        <Kpi label="Not yet booked" value={money(trip.totals.notBooked)} />
      </div>

      <Card className="bg-sand">
        <SectionTitle>Who owes whom · vacation only</SectionTitle>
        {trip.totals.remainingLizOwesBryce === 0 && trip.totals.remainingBryceOwesLiz === 0 ? (
          <>
            <p className="text-3xl font-bold text-navy">All settled</p>
            <p className="mt-1 text-sm text-muted">Neither person owes the other.</p>
          </>
        ) : trip.totals.net === 0 ? (
          <>
            <p className="text-3xl font-bold text-navy">Even</p>
            <p className="mt-1 text-sm text-muted">Opposing vacation balances cancel out.</p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-muted">{trip.totals.net < 0 ? "Bryce owes Liz" : "Liz owes Bryce"}</p>
            <p className="mt-1 text-4xl font-bold tracking-tight text-navy">{money(Math.abs(trip.totals.net))}</p>
          </>
        )}
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi label="Liz savings" value={money(trip.totals.lizSaved)} />
        <Kpi label="Bryce savings" value={money(trip.totals.bryceSaved)} />
        <Kpi label="Still needed to save" value={money(Math.max(0, trip.totals.lizTarget + trip.totals.bryceTarget - trip.totals.lizSaved - trip.totals.bryceSaved))} />
      </div>

      <Card>
        <SectionTitle>Payment progress by category</SectionTitle>
        <div className="space-y-3">
          {categories.map((category) => {
            const cost = categorySpend(trip.expenses, category);
            const paid = categoryPaid(trip.expenses, category);
            return (
              <div key={category}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span>{category}</span>
                  <span>
                    {money(paid)} of {money(cost)}
                  </span>
                </div>
                <Bar value={paid} max={cost || 1} />
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
