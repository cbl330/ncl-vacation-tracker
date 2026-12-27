import Link from "next/link";
import { saveExpense } from "@/app/actions";
import { Field, SelectField } from "@/components/ui";

type ExpenseFormProps = {
  lists: {
    categories: string[];
    locations: string[];
    responsible: string[];
    booking: string[];
    payment: string[];
  };
  expense?: {
    id: number;
    description: string;
    category: string;
    location: string;
    estimated: string | null;
    actual: string | null;
    responsible: string;
    lizResponsibility: string | null;
    bryceResponsibility: string | null;
    lizPaid: string | null;
    brycePaid: string | null;
    unassignedPaid: string | null;
    bookingStatus: string;
    paymentStatus: string;
    dueDate: string | null;
    confirmation: string;
    notes: string;
  };
};

export function ExpenseForm({ lists, expense }: ExpenseFormProps) {
  return (
    <>
    <form action={saveExpense} className="grid gap-3 md:grid-cols-2">
      {expense ? <input type="hidden" name="id" value={expense.id} /> : null}
      <div className="md:col-span-2">
        <Field label="Description" name="description" defaultValue={expense?.description} />
      </div>
      <SelectField label="Category" name="category" options={lists.categories} defaultValue={expense?.category} />
      <SelectField label="Location" name="location" options={lists.locations} defaultValue={expense?.location} />
      <Field label="Estimated cost" name="estimated" type="number" step="0.01" defaultValue={expense?.estimated} />
      <Field label="Actual cost" name="actual" type="number" step="0.01" defaultValue={expense?.actual} />
      <SelectField label="Responsible" name="responsible" options={lists.responsible} defaultValue={expense?.responsible ?? "Both"} />
      <Field label="Liz responsibility" name="lizResponsibility" type="number" step="0.01" defaultValue={expense?.lizResponsibility} />
      <Field label="Bryce responsibility" name="bryceResponsibility" type="number" step="0.01" defaultValue={expense?.bryceResponsibility} />
      <Field label="Liz paid" name="lizPaid" type="number" step="0.01" defaultValue={expense?.lizPaid} />
      <Field label="Bryce paid" name="brycePaid" type="number" step="0.01" defaultValue={expense?.brycePaid} />
      <Field label="Unassigned paid" name="unassignedPaid" type="number" step="0.01" defaultValue={expense?.unassignedPaid} />
      <SelectField label="Booking status" name="bookingStatus" options={lists.booking} defaultValue={expense?.bookingStatus ?? "Not Booked"} />
      <SelectField label="Payment status" name="paymentStatus" options={lists.payment} defaultValue={expense?.paymentStatus ?? "Not Paid"} />
      <Field label="Due date" name="dueDate" type="date" defaultValue={expense?.dueDate} />
      <Field label="Confirmation" name="confirmation" defaultValue={expense?.confirmation} />
      <div className="md:col-span-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Notes</span>
          <textarea name="notes" defaultValue={expense?.notes ?? ""} className="min-h-24 w-full rounded-xl border border-line px-3 py-2" />
        </label>
      </div>
      <button className="btn md:col-span-2" type="submit">
        {expense ? "Save expense" : "Add expense"}
      </button>
      {expense ? (
        <Link href="/expenses" className="btn-cancel md:col-span-2">
          Cancel
        </Link>
      ) : null}
    </form>
    </>
  );
}
