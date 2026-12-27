import Link from "next/link";
import { saveSettlement } from "@/app/actions";
import { Field, SelectField } from "@/components/ui";

export function SettlementForm({
  expenses,
  people,
  types,
  settlement,
}: {
  expenses: { id: number; code: string; description: string }[];
  people: string[];
  types: string[];
  settlement?: {
    id: number;
    settledOn: string | null;
    description: string;
    amount: string;
    providedBy: string;
    expenseId: number;
    type: string;
    notes: string;
  };
}) {
  return (
    <>
    <form action={saveSettlement} className="grid gap-3 md:grid-cols-2">
      {settlement ? <input type="hidden" name="id" value={settlement.id} /> : null}
      <Field label="Date" name="settledOn" type="date" defaultValue={settlement?.settledOn} />
      <Field label="Amount" name="amount" type="number" step="0.01" defaultValue={settlement?.amount} />
      <div className="md:col-span-2">
        <Field label="Description" name="description" defaultValue={settlement?.description} />
      </div>
      <SelectField label="Provided by" name="providedBy" options={people} defaultValue={settlement?.providedBy} required />
      <SelectField label="Type" name="type" options={types} defaultValue={settlement?.type} required />
      <div className="md:col-span-2">
        <SelectField
          label="Vacation expense"
          name="expenseId"
          required
          defaultValue={settlement ? String(settlement.expenseId) : ""}
          options={expenses.map((expense) => ({
            value: String(expense.id),
            label: `${expense.code} | ${expense.description}`,
          }))}
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Notes</span>
          <textarea name="notes" defaultValue={settlement?.notes ?? ""} className="min-h-20 w-full rounded-xl border border-line px-3 py-2" />
        </label>
      </div>
      <button className="btn md:col-span-2" type="submit">
        {settlement ? "Save settlement" : "Add settlement"}
      </button>
      {settlement ? (
        <Link href="/settlements" className="btn-cancel md:col-span-2">
          Cancel
        </Link>
      ) : null}
    </form>
    </>
  );
}
