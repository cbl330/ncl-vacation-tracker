import Link from "next/link";
import { SettlementList } from "@/components/SettlementList";
import { Card, SectionTitle } from "@/components/ui";
import { CardViewProvider, ViewToggle } from "@/components/ViewToggle";
import { loadTrip } from "@/lib/trip";

export default async function SettlementsPage() {
  const trip = await loadTrip();

  return (
    <CardViewProvider>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionTitle className="">Settlements</SectionTitle>
          <div className="flex items-center gap-3">
            <ViewToggle />
            <Link href="/settlements/new" className="btn text-sm">
              Add settlement
            </Link>
          </div>
        </div>
        <Card className="bg-sand">
          <p className="text-sm">
            A settlement pays down one vacation expense. Groceries, gas, and cash paybacks do not create their own debts.
          </p>
        </Card>
        <SettlementList settlements={trip.settlements} expenses={trip.expenses} />
      </div>
    </CardViewProvider>
  );
}
