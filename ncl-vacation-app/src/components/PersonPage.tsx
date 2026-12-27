import { savePersonPlan } from "@/app/actions";
import { Bar, Card, Field, Kpi, SectionTitle } from "@/components/ui";
import { money, pct } from "@/lib/money";
import { categorySpend, listOf, loadTrip } from "@/lib/trip";

export async function PersonPage({ person }: { person: "Liz" | "Bryce" }) {
  const trip = await loadTrip();
  const color = person === "Liz" ? "#6d4c8d" : "#1f6f8b";
  const share = person === "Liz" ? trip.totals.lizShare : trip.totals.bryceShare;
  const paid = person === "Liz" ? trip.totals.lizPaid : trip.totals.brycePaid;
  const savings = trip.savings.find((row) => row.person === person);
  const plans = trip.plans.filter((row) => row.person === person);
  const categories = listOf(trip.lists, "category");
  const saved = plans.reduce((sum, row) => sum + Number(row.saved ?? 0), 0);
  const target = Number(savings?.overallTarget ?? 0);
  const budget = person === "Liz" ? Number(trip.settings.lizBudget ?? 0) : Number(trip.settings.bryceBudget ?? 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi label={`${person} vacation share`} value={money(share)} />
        <Kpi label={`${person} paid to vendors`} value={money(paid)} />
        <Kpi label="Budget remaining" value={budget ? money(budget - share) : "No budget set"} />
        <Kpi label="Savings recorded" value={money(saved)} />
        <Kpi label="Savings target" value={money(target)} />
        <Kpi label="Still needed to save" value={money(Math.max(0, target - saved))} />
      </div>

      <Card>
        <SectionTitle>{person} plans and savings</SectionTitle>
        <p className="mb-3 text-sm text-muted">Savings stay on this page and never count as trip spending.</p>
        <form action={savePersonPlan} className="space-y-4">
          <input type="hidden" name="person" value={person} />
          <Field label="Overall savings target" name="overallTarget" type="number" step="0.01" defaultValue={savings?.overallTarget} />
          {categories.map((category) => {
            const plan = plans.find((row) => row.category === category);
            const spend = categorySpend(trip.expenses, category, person);
            const categoryBudget = Number(plan?.budget ?? 0);
            const categorySaved = Number(plan?.saved ?? 0);
            const categoryTarget = Number(plan?.savingsTarget ?? 0);
            return (
              <div key={category} className="rounded-2xl border border-line p-3">
                <input type="hidden" name="category" value={category} />
                <div className="mb-2 flex justify-between gap-2">
                  <p className="font-bold text-navy">{category}</p>
                  <p className="text-sm">{money(spend)} share</p>
                </div>
                <Bar value={categoryBudget ? spend : spend} max={categoryBudget || Math.max(spend, 1)} color={color} />
                <p className="mt-1 text-xs text-muted">Budget used {pct(categoryBudget ? spend / categoryBudget : null)}</p>
                <div className="mt-3 grid gap-3 md:grid-cols-3">
                  <Field label="Category budget" name={`budget:${category}`} type="number" step="0.01" defaultValue={plan?.budget} />
                  <Field label="Saved" name={`saved:${category}`} type="number" step="0.01" defaultValue={plan?.saved} />
                  <Field label="Savings target" name={`target:${category}`} type="number" step="0.01" defaultValue={plan?.savingsTarget} />
                </div>
                <div className="mt-3">
                  <p className="mb-1 text-xs text-muted">Savings progress {pct(categoryTarget ? categorySaved / categoryTarget : null)}</p>
                  <Bar value={categorySaved} max={categoryTarget || Math.max(categorySaved, 1)} color={color} />
                </div>
              </div>
            );
          })}
          <button className="btn" type="submit">
            Save {person} plans
          </button>
        </form>
      </Card>
    </div>
  );
}
