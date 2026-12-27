import { sql } from "drizzle-orm";
import { getDb } from "./index";

let schemaReady = false;

export async function ensureSchema() {
  if (schemaReady) return;
  const db = getDb();
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS trip_settings (
      id integer PRIMARY KEY DEFAULT 1,
      trip_name text NOT NULL,
      overall_budget numeric(12, 2),
      liz_budget numeric(12, 2),
      bryce_budget numeric(12, 2)
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS expenses (
      id serial PRIMARY KEY,
      code text NOT NULL UNIQUE,
      description text NOT NULL,
      category text NOT NULL DEFAULT '',
      location text NOT NULL DEFAULT '',
      estimated numeric(12, 2),
      actual numeric(12, 2),
      responsible text NOT NULL DEFAULT 'Both',
      liz_responsibility numeric(12, 2),
      bryce_responsibility numeric(12, 2),
      liz_paid numeric(12, 2),
      bryce_paid numeric(12, 2),
      unassigned_paid numeric(12, 2),
      booking_status text NOT NULL DEFAULT 'Not Booked',
      payment_status text NOT NULL DEFAULT 'Not Paid',
      due_date date,
      confirmation text NOT NULL DEFAULT '',
      booking_reference text NOT NULL DEFAULT '',
      vendor text NOT NULL DEFAULT '',
      notes text NOT NULL DEFAULT ''
    )
  `);
  await db.execute(sql`
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS booking_reference text NOT NULL DEFAULT ''
  `);
  await db.execute(sql`
    ALTER TABLE expenses ADD COLUMN IF NOT EXISTS vendor text NOT NULL DEFAULT ''
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS settlements (
      id serial PRIMARY KEY,
      settled_on date,
      description text NOT NULL,
      amount numeric(12, 2) NOT NULL,
      provided_by text NOT NULL,
      expense_id integer NOT NULL,
      type text NOT NULL,
      notes text NOT NULL DEFAULT ''
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS person_savings (
      person text PRIMARY KEY,
      overall_target numeric(12, 2)
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS category_plans (
      id serial PRIMARY KEY,
      person text NOT NULL,
      category text NOT NULL,
      budget numeric(12, 2),
      saved numeric(12, 2),
      savings_target numeric(12, 2)
    )
  `);
  await db.execute(sql`
    CREATE UNIQUE INDEX IF NOT EXISTS category_plans_person_category
    ON category_plans (person, category)
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS list_values (
      id serial PRIMARY KEY,
      kind text NOT NULL,
      value text NOT NULL,
      sort_order integer NOT NULL DEFAULT 0
    )
  `);
  schemaReady = true;
}
