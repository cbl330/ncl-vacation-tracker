import { ExpenseForm } from "@/components/ExpenseForm";
import { Card, SectionTitle } from "@/components/ui";
import { listOf, loadTrip } from "@/lib/trip";

export default async function NewExpensePage() {
  const trip = await loadTrip();
  return (
    <Card>
      <SectionTitle>Add expense</SectionTitle>
      <ExpenseForm
        lists={{
          categories: listOf(trip.lists, "category"),
          locations: listOf(trip.lists, "location"),
          responsible: listOf(trip.lists, "responsible"),
          booking: listOf(trip.lists, "booking"),
          payment: listOf(trip.lists, "payment"),
        }}
      />
    </Card>
  );
}
