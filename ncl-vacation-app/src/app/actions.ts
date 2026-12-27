"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { categoryPlans, expenses, listValues, personSavings, settlements, tripSettings } from "@/db/schema";
import { splitEvenly } from "@/lib/calc";
import { nextExpenseCode } from "@/lib/trip";

function text(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function money(form: FormData, key: string) {
  const value = text(form, key);
  return value === "" ? null : Number(value).toFixed(2);
}

function responsibilityShares(responsible: string, cost: string | null) {
  if (cost === null) return { liz: null, bryce: null };
  if (responsible === "Liz") return { liz: cost, bryce: "0.00" };
  if (responsible === "Bryce") return { liz: "0.00", bryce: cost };
  const split = splitEvenly(Number(cost));
  return { liz: split.liz.toFixed(2), bryce: split.bryce.toFixed(2) };
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/bookings");
  revalidatePath("/settlements");
  revalidatePath("/liz");
  revalidatePath("/bryce");
  revalidatePath("/balances");
  revalidatePath("/lists");
  revalidatePath("/settings");
}

export async function saveTripSettings(form: FormData) {
  const db = getDb();
  await db
    .update(tripSettings)
    .set({
      tripName: text(form, "tripName") || "Norwegian Prima: London to Iceland, 11 days",
      overallBudget: money(form, "overallBudget"),
      lizBudget: money(form, "lizBudget"),
      bryceBudget: money(form, "bryceBudget"),
    })
    .where(eq(tripSettings.id, 1));
  refresh();
}

export async function saveExpense(form: FormData) {
  const db = getDb();
  const id = Number(text(form, "id"));
  const cost = money(form, "cost");
  const responsible = text(form, "responsible") || "Both";
  const shares = responsibilityShares(responsible, cost);
  const values = {
    description: text(form, "description"),
    category: text(form, "category"),
    location: text(form, "location"),
    estimated: cost,
    actual: cost,
    responsible,
    lizResponsibility: shares.liz,
    bryceResponsibility: shares.bryce,
    lizPaid: responsible === "Bryce" ? null : money(form, "lizPaid"),
    brycePaid: responsible === "Liz" ? null : money(form, "brycePaid"),
    unassignedPaid: responsible === "Both" ? money(form, "unassignedPaid") : null,
    bookingStatus: text(form, "bookingStatus") || "Not Booked",
    paymentStatus: text(form, "paymentStatus") || "Not Paid",
    dueDate: text(form, "dueDate") || null,
    confirmation: text(form, "confirmation"),
    bookingReference: text(form, "bookingReference"),
    vendor: text(form, "vendor"),
    notes: text(form, "notes"),
  };

  if (!values.description) {
    throw new Error("Description is required.");
  }

  if (id) {
    await db.update(expenses).set(values).where(eq(expenses.id, id));
  } else {
    await db.insert(expenses).values({ ...values, code: await nextExpenseCode() });
  }
  refresh();
  redirect("/expenses");
}

export async function saveSettlement(form: FormData) {
  const db = getDb();
  const id = Number(text(form, "id"));
  const values = {
    settledOn: text(form, "settledOn") || null,
    description: text(form, "description"),
    amount: money(form, "amount") ?? "0.00",
    providedBy: text(form, "providedBy"),
    expenseId: Number(text(form, "expenseId")),
    type: text(form, "type"),
    notes: text(form, "notes"),
  };

  if (!values.description || !values.providedBy || !values.expenseId || !values.type) {
    throw new Error("Settlement is incomplete.");
  }

  if (id) {
    await db.update(settlements).set(values).where(eq(settlements.id, id));
  } else {
    await db.insert(settlements).values(values);
  }
  refresh();
  redirect("/settlements");
}

export async function saveBookingVendor(form: FormData) {
  const db = getDb();
  const id = Number(text(form, "id"));
  if (!id) throw new Error("Booking is missing.");
  await db.update(expenses).set({ vendor: text(form, "vendor") }).where(eq(expenses.id, id));
  refresh();
  redirect("/bookings");
}

export async function deleteExpense(form: FormData) {
  const db = getDb();
  const id = Number(text(form, "id"));
  if (!id) throw new Error("Expense is missing.");
  await db.delete(settlements).where(eq(settlements.expenseId, id));
  await db.delete(expenses).where(eq(expenses.id, id));
  refresh();
  redirect("/expenses");
}

export async function deleteSettlement(form: FormData) {
  const db = getDb();
  const id = Number(text(form, "id"));
  if (!id) throw new Error("Settlement is missing.");
  await db.delete(settlements).where(eq(settlements.id, id));
  refresh();
  redirect("/settlements");
}

function personPath(person: string) {
  return person === "Bryce" ? "/bryce" : "/liz";
}

export async function savePersonPlan(form: FormData) {
  const db = getDb();
  const person = text(form, "person");
  if (person !== "Liz" && person !== "Bryce") throw new Error("Person is missing.");
  await db
    .update(personSavings)
    .set({ overallTarget: money(form, "overallTarget") })
    .where(eq(personSavings.person, person));

  const categories = form.getAll("category").map(String);
  for (const category of categories) {
    await db
      .update(categoryPlans)
      .set({
        budget: money(form, `budget:${category}`),
        saved: money(form, `saved:${category}`),
        savingsTarget: money(form, `target:${category}`),
      })
      .where(and(eq(categoryPlans.person, person), eq(categoryPlans.category, category)));
  }
  refresh();
  redirect(personPath(person));
}

export async function addPersonSection(form: FormData) {
  const db = getDb();
  const person = text(form, "person");
  const selected = text(form, "category");
  const created = text(form, "newCategory");
  const category = created || selected;
  if (person !== "Liz" && person !== "Bryce") throw new Error("Person is missing.");
  if (!category) throw new Error("Section name is required.");

  const categories = await db.select().from(listValues).where(eq(listValues.kind, "category"));
  if (!categories.some((row) => row.value === category)) {
    await db.insert(listValues).values({ kind: "category", value: category, sortOrder: categories.length });
  }

  const existing = await db
    .select()
    .from(categoryPlans)
    .where(and(eq(categoryPlans.person, person), eq(categoryPlans.category, category)))
    .limit(1);
  if (existing.length === 0) {
    await db.insert(categoryPlans).values({
      person,
      category,
      budget: money(form, "budget"),
    });
  } else if (money(form, "budget")) {
    await db
      .update(categoryPlans)
      .set({ budget: money(form, "budget") })
      .where(and(eq(categoryPlans.person, person), eq(categoryPlans.category, category)));
  }

  refresh();
  redirect(personPath(person));
}

export async function deletePersonSection(form: FormData) {
  const db = getDb();
  const id = Number(text(form, "id"));
  if (!id) throw new Error("Section is missing.");
  const [plan] = await db.select().from(categoryPlans).where(eq(categoryPlans.id, id)).limit(1);
  if (!plan) throw new Error("Section is missing.");
  await db.delete(categoryPlans).where(eq(categoryPlans.id, id));
  refresh();
  redirect(personPath(plan.person));
}

export async function addListValue(form: FormData) {
  const db = getDb();
  const kind = text(form, "kind");
  const value = text(form, "value");
  if (!kind || !value) return;
  const existing = await db.select().from(listValues).where(eq(listValues.kind, kind));
  await db.insert(listValues).values({ kind, value, sortOrder: existing.length });
  refresh();
}
