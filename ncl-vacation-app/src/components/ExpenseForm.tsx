"use client";

import Link from "next/link";
import { useState } from "react";
import { saveExpense } from "@/app/actions";
import { Field, SelectField } from "@/components/ui";
import { recordedCost, splitEvenly } from "@/lib/calc";
import { num } from "@/lib/money";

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
    bookingReference: string;
    vendor: string;
    notes: string;
  };
};

export function ExpenseForm({ lists, expense }: ExpenseFormProps) {
  const [cost, setCost] = useState(recordedCost(expense ?? { estimated: null, actual: null }) ?? "");
  const [responsible, setResponsible] = useState(expense?.responsible ?? "Both");
  const [lizPaid, setLizPaid] = useState(expense?.lizPaid ?? "");
  const [brycePaid, setBrycePaid] = useState(expense?.brycePaid ?? "");
  const [unassignedPaid, setUnassignedPaid] = useState(expense?.unassignedPaid ?? "");
  const both = responsible === "Both";
  const lizOnly = responsible === "Liz";
  const bryceOnly = responsible === "Bryce";
  const fullCost = cost === "" ? "" : num(cost).toFixed(2);
  const split = both && cost !== "" ? splitEvenly(num(cost)) : null;

  return (
    <form action={saveExpense} className="grid gap-3 md:grid-cols-2">
      {expense ? <input type="hidden" name="id" value={expense.id} /> : null}
      <div className="md:col-span-2">
        <Field label="Description" name="description" defaultValue={expense?.description} />
      </div>
      <SelectField label="Category" name="category" options={lists.categories} defaultValue={expense?.category} />
      <SelectField label="Location" name="location" options={lists.locations} defaultValue={expense?.location} />
      <Field label="Cost" name="cost" type="number" step="0.01" value={cost} onChange={setCost} />
      <SelectField
        label="Responsible"
        name="responsible"
        options={lists.responsible}
        value={responsible}
        onChange={setResponsible}
      />
      {lizOnly || both ? (
        <Field
          label="Liz responsibility"
          name="lizResponsibility"
          type="number"
          step="0.01"
          value={lizOnly ? fullCost : split ? split.liz.toFixed(2) : ""}
          readOnly
        />
      ) : null}
      {bryceOnly || both ? (
        <Field
          label="Bryce responsibility"
          name="bryceResponsibility"
          type="number"
          step="0.01"
          value={bryceOnly ? fullCost : split ? split.bryce.toFixed(2) : ""}
          readOnly
        />
      ) : null}
      {lizOnly || both ? (
        <Field label="Liz paid" name="lizPaid" type="number" step="0.01" value={lizPaid} onChange={setLizPaid} />
      ) : null}
      {bryceOnly || both ? (
        <Field label="Bryce paid" name="brycePaid" type="number" step="0.01" value={brycePaid} onChange={setBrycePaid} />
      ) : null}
      {both ? (
        <Field
          label="Unassigned paid"
          name="unassignedPaid"
          type="number"
          step="0.01"
          value={unassignedPaid}
          onChange={setUnassignedPaid}
        />
      ) : null}
      <SelectField label="Booking status" name="bookingStatus" options={lists.booking} defaultValue={expense?.bookingStatus ?? "Not Booked"} />
      <SelectField label="Payment status" name="paymentStatus" options={lists.payment} defaultValue={expense?.paymentStatus ?? "Not Paid"} />
      <Field label="Due date" name="dueDate" type="date" defaultValue={expense?.dueDate} />
      <div className="grid gap-3">
        <Field label="Confirmation #" name="confirmation" defaultValue={expense?.confirmation} />
        <Field label="Booking Reference #" name="bookingReference" defaultValue={expense?.bookingReference} />
        <Field label="Vendor" name="vendor" defaultValue={expense?.vendor} />
      </div>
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
  );
}
