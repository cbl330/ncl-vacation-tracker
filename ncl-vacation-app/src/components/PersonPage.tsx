import { deletePersonSection, savePersonPlan } from "@/app/actions";
import { CardLayout } from "@/components/CardLayout";
import { DeleteButton } from "@/components/DeleteButton";
import { PersonSectionForm } from "@/components/PersonSectionForm";
import { Bar, Card, Field, Kpi, SectionTitle } from "@/components/ui";
import { ViewToggle } from "@/components/ViewToggle";
import { personBudgetStatus, personPaid, personShare, type ComputedExpense } from "@/lib/calc";
import { money, pct } from "@/lib/money";
import { categorySpend, listOf, loadTrip } from "@/lib/trip";

export async function PersonPage({ person }: { person: "Liz" | "Bryce" }) {
  const trip = await loadTrip();
  const color = person === "Liz" ? "#6d4c8d" : "#1f6f8b";
  const categoryOrder = listOf(trip.lists, "category");
  const plans = trip.plans
    .filter((row) => row.person === person)
    .sort((a, b) => categoryIndex(categoryOrder, a.category) - categoryIndex(categoryOrder, b.category));
  const saved = plans.reduce((sum, row) => sum + Number(row.saved ?? 0), 0);
  const target = plans.reduce((sum, row) => sum + Number(row.savingsTarget ?? 0), 0);
  const paid = plans.reduce((sum, plan) => sum + categorySpend(trip.expenses, plan.category, person), 0);
  const stillNeeded = Math.max(0, target - paid - saved);
  const saveFormId = `person-plan-${person}`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle className="">{person}</SectionTitle>
        <ViewToggle />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Paid" value={money(paid)} />
        <Kpi label="Savings recorded" value={money(saved)} />
        <Kpi label="Savings target" value={money(target)} />
        <Kpi label="Still needed to save" value={money(stillNeeded)} />
      </div>

      <Card>
        <SectionTitle>Add section</SectionTitle>
        <p className="mb-3 text-sm text-muted">
          Add a personal budget section for {person}. New category names also become available on expenses.
        </p>
        <PersonSectionForm person={person} categories={categoryOrder} />
      </Card>

      <form id={saveFormId} action={savePersonPlan} className="hidden">
        <input type="hidden" name="person" value={person} />
      </form>

      <div className="space-y-4">
        {plans.length === 0 ? <Card>No budget sections yet. Add a section to start tracking.</Card> : null}

        {plans.length > 0 ? (
          <CardLayout>
            {plans.map((plan) => {
              const matching = trip.expenses.filter(
                (expense) =>
                  expense.category === plan.category &&
                  expense.bookingStatus !== "Cancelled" &&
                  (personShare(expense, person) > 0 || personPaid(expense, person) > 0),
              );
              const spend = categorySpend(trip.expenses, plan.category, person);
              const categorySaved = Number(plan.saved ?? 0);
              const categoryTarget = Number(plan.savingsTarget ?? 0);
              const progress = spend + categorySaved;
              return (
                <Card key={plan.id} className="h-full">
                  <input type="hidden" name="category" value={plan.category} form={saveFormId} />
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-navy">{plan.category}</p>
                      <p className="text-sm text-muted">
                        {money(progress)} toward {categoryTarget ? money(categoryTarget) : "no target"}
                      </p>
                    </div>
                    <DeleteButton action={deletePersonSection} id={plan.id} />
                  </div>
                  <Bar value={categoryTarget ? progress : 0} max={categoryTarget || 1} color={color} />
                  <p className="mt-1 text-xs text-muted">
                    {money(spend)} paid + {money(categorySaved)} saved of{" "}
                    {categoryTarget ? money(categoryTarget) : "no target"} · {pct(categoryTarget ? progress / categoryTarget : null)}
                  </p>
                  <div className="mt-3 grid gap-3">
                    <Field label="Saved" name={`saved:${plan.category}`} type="number" step="0.01" defaultValue={plan.saved} form={saveFormId} />
                    <Field
                      label="Savings target"
                      name={`target:${plan.category}`}
                      type="number"
                      step="0.01"
                      defaultValue={plan.savingsTarget}
                      form={saveFormId}
                    />
                  </div>
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted">Expenses</p>
                    {matching.length === 0 ? <p className="text-sm text-muted">No matching expenses yet.</p> : null}
                    {matching.map((expense) => (
                      <ExpenseStatusRow key={expense.id} expense={expense} person={person} />
                    ))}
                  </div>
                </Card>
              );
            })}
          </CardLayout>
        ) : null}

        <button className="btn" type="submit" form={saveFormId}>
          Save {person} plans
        </button>
      </div>
    </div>
  );
}

function ExpenseStatusRow({ expense, person }: { expense: ComputedExpense; person: "Liz" | "Bryce" }) {
  const status = personBudgetStatus(expense, person);
  const share = personShare(expense, person);
  const paid = personPaid(expense, person);
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span>
        {expense.code} · {expense.description}
        <span className="block text-xs text-muted">{statusLabel(status)}</span>
      </span>
      <span className="text-right font-bold text-navy">
        {money(paid)}
        <span className="block text-xs font-medium text-muted">Share {money(share)}</span>
      </span>
    </div>
  );
}

function statusLabel(status: ReturnType<typeof personBudgetStatus>) {
  if (status === "paid") return "Paid";
  if (status === "partial") return "Partially paid";
  if (status === "unpaid") return "Not paid yet";
  return "Not counted";
}

function categoryIndex(order: string[], category: string) {
  const index = order.indexOf(category);
  return index === -1 ? order.length : index;
}
