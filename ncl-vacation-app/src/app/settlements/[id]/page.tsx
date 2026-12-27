import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { deleteSettlement } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { SettlementForm } from "@/components/SettlementForm";
import { Card, SectionTitle } from "@/components/ui";
import { getDb } from "@/db";
import { settlements } from "@/db/schema";
import { listOf, loadTrip } from "@/lib/trip";

export default async function EditSettlementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const trip = await loadTrip();
  const [settlement] = await getDb().select().from(settlements).where(eq(settlements.id, Number(id))).limit(1);
  if (!settlement) notFound();

  return (
    <Card>
      <div className="mb-3 flex items-start justify-between gap-3">
        <SectionTitle className="">Edit settlement</SectionTitle>
        <DeleteButton action={deleteSettlement} id={settlement.id} />
      </div>
      <SettlementForm
        settlement={settlement}
        expenses={trip.expenses}
        people={listOf(trip.lists, "person")}
        types={listOf(trip.lists, "settlementType")}
      />
    </Card>
  );
}
