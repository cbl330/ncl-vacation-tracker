import { deletePersonSection, savePersonPlan } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { PersonSectionForm } from "@/components/PersonSectionForm";
import { Bar, Card, Field, Kpi, SectionTitle } from "@/components/ui";
import { personBudgetStatus, personCountedShare, personShare, type ComputedExpense } from "@/lib/calc";
import { money, pct } from "@/lib/money";
import { categorySpend, listOf, loadTrip } from "@/lib/trip";

export async function PersonPage({ person }: { person: "Liz" | "Bryce" }) {
  const trip = await loadTrip();
  const color = person === "Liz" ? "#6d4c8d" : "#1f6f8b";
  const savings = trip.savings.find((row) => row.person === person);
  const categoryOrder = listOf(trip.lists, "category");
  const plans = trip.plans
    .filter((row) => row.person === person)
    .sort((a, b) => categoryIndex(categoryOrder, a.category) - categoryIndex(categoryOrder, b.category));
  const availableCategories = categoryOrder.filter((category) => !plans.some((plan) => plan.category === category));
  const saved = plans.reduce((sum, row) => sum + Number(row.saved ?? 0), 0);
  const target = Number(savings?.overallTarget ?? 0);
  const counted = plans.reduce((sum, plan) => sum + categorySpend(trip.expenses, plan.category, person), 0);
  const budgetTotal = plans.reduce((sum, plan) => sum + Number(plan.budget ?? 0), 0);
  const saveFormId = `person-plan-${person}`;

  return (
    <div className="space-y-5">
      <SectionTitle className="">{person}</SectionTitle>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi label="Counted spend" value={money(counted)} />
        <Kpi label="Section budgets" value={budgetTotal ? money(budgetTotal) : "No budget set"} />
        <Kpi label="Budget remaining" value={budgetTotal ? money(budgetTotal - counted) : "No budget set"} />
        <Kpi label="Savings recorded" value={money(saved)} />
        <Kpi label="Savings target" value={money(target)} />
        <Kpi label="Still needed to save" value={money(Math.max(0, target - saved))} />
      </div>

      <Card>
        <SectionTitle>Add section</SectionTitle>
        <p className="mb-3 text-sm text-muted">
          Add a personal budget section for {person}. New category names also become available on expenses.
        </p>
        <PersonSectionForm person={person} categories={availableCategories} />
      </Card>

      <form id={saveFormId} action={savePersonPlan} className="hidden">
        <input type="hidden" name="person" value={person} />
      </form>

      <div className="space-y-4">
        <Card>
          <SectionTitle>{person} savings</SectionTitle>
          <p className="mb-3 text-sm text-muted">Savings stay on this page and never count as trip spending.</p>
          <Field
            label="Overall savings target"
            name="overallTarget"
            type="number"
            step="0.01"
            defaultValue={savings?.overallTarget}
            form={saveFormId}
          />
        </Card>

        {plans.length === 0 ? <Card>No budget sections yet. Add a section to start tracking.</Card> : null}

        {plans.map((plan) => {
          const spend = categorySpend(trip.expenses, plan.category, person);
          const categoryBudget = Number(plan.budget ?? 0);
          const categorySaved = Number(plan.saved ?? 0);
          const categoryTarget = Number(plan.savingsTarget ?? 0);
          const matching = trip.expenses.filter(
            (expense) => expense.category === plan.category && personShare(expense, person) > 0 && expense.bookingStatus !== "Cancelled",
          );
          return (
            <Card key={plan.id}>
              <input type="hidden" name="category" value={plan.category} form={saveFormId} />
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-navy">{plan.category}</p>
                  <p className="text-sm text-muted">{money(spend)} counted</p>
                </div>
                <DeleteButton action={deletePersonSection} id={plan.id} />
              </div>
              <Bar value={spend} max={categoryBudget || Math.max(spend, 1)} color={color} />
              <p className="mt-1 text-xs text-muted">
                {money(spend)} of {categoryBudget ? money(categoryBudget) : "no budget"} · Budget used{" "}
                {pct(categoryBudget ? spend / categoryBudget : null)}
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <Field label="Section budget" name={`budget:${plan.category}`} type="number" step="0.01" defaultValue={plan.budget} form={saveFormId} />
                <Field label="Saved" name={`saved:${plan.category}`} type="number" step="0.01" defaultValue={plan.saved} form={saveFormId} />
                <Field label="Savings target" name={`target:${plan.category}`} type="number" step="0.01" defaultValue={plan.savingsTarget} form={saveFormId} />
              </div>
              <div className="mt-3">
                <p className="mb-1 text-xs text-muted">Savings progress {pct(categoryTarget ? categorySaved / categoryTarget : null)}</p>
                <Bar value={categorySaved} max={categoryTarget || Math.max(categorySaved, 1)} color={color} />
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
  const counted = personCountedShare(expense, person);
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span>
        {expense.code} · {expense.description}
        <span className="block text-xs text-muted">{statusLabel(status, person)}</span>
      </span>
      <span className="text-right font-bold text-navy">
        {money(counted)}
        <span className="block text-xs font-medium text-muted">Share {money(share)}</span>
      </span>
    </div>
  );
}

function statusLabel(status: ReturnType<typeof personBudgetStatus>, person: "Liz" | "Bryce") {
  if (status === "counted") return "Counted";
  if (status === "waiting-payment") return "Waiting for payment";
  if (status === "waiting-settlement") return `Waiting for ${person} to settle`;
  return "Not counted";
}

function categoryIndex(order: string[], category: string) {
  const index = order.indexOf(category);
  return index === -1 ? order.length : index;
}
