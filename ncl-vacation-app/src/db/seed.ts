import { and, eq } from "drizzle-orm";
import { ensureSchema } from "./ensure-schema";
import { getDb } from "./index";
import { categoryPlans, expenses, listValues, personSavings, tripSettings } from "./schema";
import {
  BOOKING,
  CATEGORIES,
  LOCATIONS,
  MIGRATED,
  PAYMENT,
  PEOPLE,
  RESPONSIBLE,
  SETTLEMENT_TYPES,
  expenseCode,
  moneyOrNull,
} from "./seed-data";

async function dropCasinoBankroll() {
  const db = getDb();
  await db.delete(listValues).where(and(eq(listValues.kind, "category"), eq(listValues.value, "Casino Bankroll")));
  await db.delete(categoryPlans).where(eq(categoryPlans.category, "Casino Bankroll"));
  await db.update(expenses).set({ category: "Miscellaneous" }).where(eq(expenses.category, "Casino Bankroll"));
}

export async function seedIfEmpty() {
  await ensureSchema();
  await dropCasinoBankroll();
  const db = getDb();
  const existing = await db.select({ id: tripSettings.id }).from(tripSettings).limit(1);
  if (existing.length > 0) return;

  await db.insert(tripSettings).values({
    id: 1,
    tripName: "Norwegian Prima: London to Iceland, 11 days",
  });

  await db.insert(personSavings).values([
    { person: "Liz", overallTarget: null },
    { person: "Bryce", overallTarget: null },
  ]);

  await db.insert(expenses).values(
    MIGRATED.map((row, index) => ({
      code: expenseCode(index + 1),
      description: row[0],
      category: row[1],
      location: row[2],
      estimated: moneyOrNull(row[3]),
      actual: moneyOrNull(row[4]),
      responsible: row[5],
      lizResponsibility: moneyOrNull(row[6]),
      bryceResponsibility: moneyOrNull(row[7]),
      lizPaid: moneyOrNull(row[8]),
      brycePaid: moneyOrNull(row[9]),
      unassignedPaid: moneyOrNull(row[10]),
      bookingStatus: row[11],
      paymentStatus: row[12],
      dueDate: row[13],
      confirmation: row[14] ?? "",
      bookingReference: "",
      notes: row[15],
    })),
  );

  const lists = [
    ...CATEGORIES.map((value, index) => ({ kind: "category", value, sortOrder: index })),
    ...LOCATIONS.map((value, index) => ({ kind: "location", value, sortOrder: index })),
    ...BOOKING.map((value, index) => ({ kind: "booking", value, sortOrder: index })),
    ...PAYMENT.map((value, index) => ({ kind: "payment", value, sortOrder: index })),
    ...PEOPLE.map((value, index) => ({ kind: "person", value, sortOrder: index })),
    ...RESPONSIBLE.map((value, index) => ({ kind: "responsible", value, sortOrder: index })),
    ...SETTLEMENT_TYPES.map((value, index) => ({ kind: "settlementType", value, sortOrder: index })),
  ];
  await db.insert(listValues).values(lists);

  await db.insert(categoryPlans).values(
    PEOPLE.flatMap((person) =>
      CATEGORIES.map((category) => ({
        person,
        category,
        budget: null,
        saved: null,
        savingsTarget: null,
      })),
    ),
  );
}

if (process.argv[1]?.includes("seed")) {
  seedIfEmpty()
    .then(() => {
      console.log("Seed complete");
      process.exit(0);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
