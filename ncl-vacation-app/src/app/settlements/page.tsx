import Link from "next/link";
import { SettlementList } from "@/components/SettlementList";
import { Card, SectionTitle } from "@/components/ui";
import { loadTrip } from "@/lib/trip";

export default async function SettlementsPage() {
  const trip = await loadTrip();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SectionTitle className="">Settlements</SectionTitle>
        <Link href="/settlements/new" className="btn text-sm">
          Add settlement
        </Link>
      </div>
      <Card className="bg-sand">
        <p className="text-sm">
          A settlement pays down one vacation expense. Groceries, gas, and cash paybacks do not create their own debts.
        </p>
      </Card>
      <SettlementList settlements={trip.settlements} expenses={trip.expenses} />
    </div>
  );
}
