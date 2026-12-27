import { SettlementForm } from "@/components/SettlementForm";
import { Card, SectionTitle } from "@/components/ui";
import { listOf, loadTrip } from "@/lib/trip";

export default async function NewSettlementPage() {
  const trip = await loadTrip();
  return (
    <Card>
      <SectionTitle>Add settlement</SectionTitle>
      <SettlementForm expenses={trip.expenses} people={listOf(trip.lists, "person")} types={listOf(trip.lists, "settlementType")} />
    </Card>
  );
}
