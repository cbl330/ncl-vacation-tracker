import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { seedIfEmpty } from "@/db/seed";
import { categoryPlans, expenses, listValues, personSavings, settlements, tripSettings } from "@/db/schema";
import { computeExpense, settleText, type ComputedExpense, type SettlementRow } from "./calc";
import { num } from "./money";

export async function loadTrip() {
  await seedIfEmpty();
  const db = getDb();

  const [settingsRow] = await db.select().from(tripSettings).limit(1);
  const settings = settingsRow ?? {
    id: 1,
    tripName: "Norwegian Prima: London to Iceland, 11 days",
    overallBudget: null,
    lizBudget: null,
    bryceBudget: null,
  };
  const expenseRows = await db.select().from(expenses).orderBy(asc(expenses.id));
  const settlementRows = await db.select().from(settlements).orderBy(asc(settlements.id));
  const lists = await db.select().from(listValues).orderBy(asc(listValues.sortOrder), asc(listValues.id));
  const savings = await db.select().from(personSavings);
  const plans = await db.select().from(categoryPlans);

  const computed = expenseRows.map((expense) => computeExpense(expense, settlementRows));
  const active = computed.filter((row) => row.bookingStatus !== "Cancelled");

  const estimated = active.reduce((sum, row) => sum + num(row.estimated), 0);
  const actual = active.reduce((sum, row) => sum + num(row.actual), 0);
  const current = computed.reduce((sum, row) => sum + row.workingCost, 0);
  const booked = computed.filter((row) => row.bookingStatus === "Booked").reduce((sum, row) => sum + row.workingCost, 0);
  const paid = computed.reduce((sum, row) => sum + row.totalPaid, 0);
  const due = computed.reduce((sum, row) => sum + row.remainingDue, 0);
  const notBooked = computed
    .filter((row) => ["Not Booked", "Researching", "Planned"].includes(row.bookingStatus))
    .reduce((sum, row) => sum + row.workingCost, 0);

  const grossLizOwesBryce = computed.reduce((sum, row) => sum + row.lizOwesBryce, 0);
  const grossBryceOwesLiz = computed.reduce((sum, row) => sum + row.bryceOwesLiz, 0);
  const remainingLizOwesBryce = computed.reduce((sum, row) => sum + row.remainingLizOwesBryce, 0);
  const remainingBryceOwesLiz = computed.reduce((sum, row) => sum + row.remainingBryceOwesLiz, 0);

  const lizSaved = plans.filter((row) => row.person === "Liz").reduce((sum, row) => sum + num(row.saved), 0);
  const bryceSaved = plans.filter((row) => row.person === "Bryce").reduce((sum, row) => sum + num(row.saved), 0);
  const lizTarget = savingsTarget("Liz", savings, plans);
  const bryceTarget = savingsTarget("Bryce", savings, plans);

  return {
    settings,
    expenses: computed,
    settlements: settlementRows as SettlementRow[],
    lists,
    savings,
    plans,
    totals: {
      estimated,
      actual,
      current,
      booked,
      paid,
      due,
      notBooked,
      grossLizOwesBryce,
      grossBryceOwesLiz,
      settledTowardLiz: grossLizOwesBryce - remainingLizOwesBryce,
      settledTowardBryce: grossBryceOwesLiz - remainingBryceOwesLiz,
      remainingLizOwesBryce,
      remainingBryceOwesLiz,
      net: remainingLizOwesBryce - remainingBryceOwesLiz,
      settleText: settleText(remainingLizOwesBryce, remainingBryceOwesLiz),
      lizShare: active.reduce((sum, row) => sum + num(row.lizResponsibility), 0),
      bryceShare: active.reduce((sum, row) => sum + num(row.bryceResponsibility), 0),
      lizPaid: computed.reduce((sum, row) => sum + num(row.lizPaid), 0),
      brycePaid: computed.reduce((sum, row) => sum + num(row.brycePaid), 0),
      lizSaved,
      bryceSaved,
      lizTarget,
      bryceTarget,
    },
  };
}

function savingsTarget(
  person: string,
  savings: { person: string; overallTarget: string | null }[],
  plans: { person: string; savingsTarget: string | null }[],
) {
  const overall = num(savings.find((row) => row.person === person)?.overallTarget);
  if (overall > 0) return overall;
  return plans.filter((row) => row.person === person).reduce((sum, row) => sum + num(row.savingsTarget), 0);
}

export function listOf(lists: { kind: string; value: string }[], kind: string) {
  return lists.filter((row) => row.kind === kind).map((row) => row.value);
}

export function categorySpend(expenses: ComputedExpense[], category: string, person?: "Liz" | "Bryce") {
  return expenses
    .filter((row) => row.category === category && row.bookingStatus !== "Cancelled")
    .reduce((sum, row) => {
      if (person === "Liz") return sum + num(row.lizResponsibility);
      if (person === "Bryce") return sum + num(row.bryceResponsibility);
      return sum + row.workingCost;
    }, 0);
}

export function categoryPaid(expenses: ComputedExpense[], category: string) {
  return expenses
    .filter((row) => row.category === category && row.bookingStatus !== "Cancelled")
    .reduce((sum, row) => sum + row.totalPaid, 0);
}

export async function nextExpenseCode() {
  const db = getDb();
  const rows = await db.select({ code: expenses.code }).from(expenses);
  const max = rows.reduce((highest, row) => {
    const value = Number(row.code.replace(/\D/g, ""));
    return Number.isFinite(value) ? Math.max(highest, value) : highest;
  }, 0);
  return `E${String(max + 1).padStart(2, "0")}`;
}

export async function getExpense(id: number) {
  const db = getDb();
  const [row] = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);
  return row ?? null;
}
