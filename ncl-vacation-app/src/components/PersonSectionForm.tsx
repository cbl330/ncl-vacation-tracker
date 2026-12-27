"use client";

import { useState } from "react";
import { addPersonSection } from "@/app/actions";
import { Field, SelectField } from "@/components/ui";

export function PersonSectionForm({
  person,
  categories,
}: {
  person: "Liz" | "Bryce";
  categories: string[];
}) {
  const [category, setCategory] = useState("");
  const [newCategory, setNewCategory] = useState("");

  return (
    <form action={addPersonSection} className="grid gap-3 md:grid-cols-2">
      <input type="hidden" name="person" value={person} />
      <SelectField
        label="Existing category"
        name="category"
        options={categories}
        value={category}
        onChange={setCategory}
      />
      <Field label="Or new category" name="newCategory" value={newCategory} onChange={setNewCategory} />
      <Field label="Section budget" name="budget" type="number" step="0.01" />
      <button className="btn md:col-span-2" type="submit">
        Add section
      </button>
    </form>
  );
}
