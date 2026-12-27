import { date, integer, numeric, pgTable, serial, text, uniqueIndex } from "drizzle-orm/pg-core";

export const tripSettings = pgTable("trip_settings", {
  id: integer("id").primaryKey().default(1),
  tripName: text("trip_name").notNull(),
  overallBudget: numeric("overall_budget", { precision: 12, scale: 2 }),
  lizBudget: numeric("liz_budget", { precision: 12, scale: 2 }),
  bryceBudget: numeric("bryce_budget", { precision: 12, scale: 2 }),
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  description: text("description").notNull(),
  category: text("category").notNull().default(""),
  location: text("location").notNull().default(""),
  estimated: numeric("estimated", { precision: 12, scale: 2 }),
  actual: numeric("actual", { precision: 12, scale: 2 }),
  responsible: text("responsible").notNull().default("Both"),
  lizResponsibility: numeric("liz_responsibility", { precision: 12, scale: 2 }),
  bryceResponsibility: numeric("bryce_responsibility", { precision: 12, scale: 2 }),
  lizPaid: numeric("liz_paid", { precision: 12, scale: 2 }),
  brycePaid: numeric("bryce_paid", { precision: 12, scale: 2 }),
  unassignedPaid: numeric("unassigned_paid", { precision: 12, scale: 2 }),
  bookingStatus: text("booking_status").notNull().default("Not Booked"),
  paymentStatus: text("payment_status").notNull().default("Not Paid"),
  dueDate: date("due_date"),
  confirmation: text("confirmation").notNull().default(""),
  bookingReference: text("booking_reference").notNull().default(""),
  vendor: text("vendor").notNull().default(""),
  notes: text("notes").notNull().default(""),
});

export const settlements = pgTable("settlements", {
  id: serial("id").primaryKey(),
  settledOn: date("settled_on"),
  description: text("description").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  providedBy: text("provided_by").notNull(),
  expenseId: integer("expense_id").notNull(),
  type: text("type").notNull(),
  notes: text("notes").notNull().default(""),
});

export const personSavings = pgTable("person_savings", {
  person: text("person").primaryKey(),
  overallTarget: numeric("overall_target", { precision: 12, scale: 2 }),
});

export const categoryPlans = pgTable(
  "category_plans",
  {
    id: serial("id").primaryKey(),
    person: text("person").notNull(),
    category: text("category").notNull(),
    budget: numeric("budget", { precision: 12, scale: 2 }),
    saved: numeric("saved", { precision: 12, scale: 2 }),
    savingsTarget: numeric("savings_target", { precision: 12, scale: 2 }),
  },
  (table) => [uniqueIndex("category_plans_person_category").on(table.person, table.category)],
);

export const listValues = pgTable("list_values", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(),
  value: text("value").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});
