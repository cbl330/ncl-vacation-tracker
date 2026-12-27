import Link from "next/link";
import { ExpenseList } from "@/components/ExpenseList";
import { SectionTitle } from "@/components/ui";
import { loadTrip } from "@/lib/trip";

export default async function ExpensesPage() {
  const trip = await loadTrip();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle className="">Vacation expenses</SectionTitle>
        <Link href="/expenses/new" className="btn text-sm">
          Add expense
        </Link>
      </div>
      <ExpenseList expenses={trip.expenses} />
    </div>
  );
}
