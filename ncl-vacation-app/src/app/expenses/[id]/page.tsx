import { notFound } from "next/navigation";
import { deleteExpense } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { ExpenseForm } from "@/components/ExpenseForm";
import { Card, SectionTitle } from "@/components/ui";
import { getExpense, listOf, loadTrip } from "@/lib/trip";

export default async function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await loadTrip();
  const expense = await getExpense(Number(id));
  if (!expense) notFound();

  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-3">
        <SectionTitle className="">Edit {expense.code}</SectionTitle>
        <DeleteButton action={deleteExpense} id={expense.id} />
      </div>
      <ExpenseForm
        expense={expense}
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
