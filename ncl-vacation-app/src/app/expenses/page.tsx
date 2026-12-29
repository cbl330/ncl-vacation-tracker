import Link from "next/link";
import { ExpenseList } from "@/components/ExpenseList";
import { SectionTitle } from "@/components/ui";
import { CardViewProvider, ViewToggle } from "@/components/ViewToggle";
import { loadTrip } from "@/lib/trip";

export default async function ExpensesPage() {
  const trip = await loadTrip();

  return (
    <CardViewProvider>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionTitle className="">Vacation expenses</SectionTitle>
          <div className="flex items-center gap-3">
            <ViewToggle />
            <Link href="/expenses/new" className="btn text-sm">
              Add expense
            </Link>
          </div>
        </div>
        <ExpenseList expenses={trip.expenses} />
      </div>
    </CardViewProvider>
  );
}
