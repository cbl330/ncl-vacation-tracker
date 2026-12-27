import { addListValue } from "@/app/actions";
import { Card, Field, SectionTitle, SelectField } from "@/components/ui";
import { listOf, loadTrip } from "@/lib/trip";

export default async function SettingsPage() {
  const trip = await loadTrip();
  const groups = [
    { kind: "category", title: "Categories" },
    { kind: "location", title: "Locations" },
    { kind: "booking", title: "Booking statuses" },
    { kind: "payment", title: "Payment statuses" },
    { kind: "settlementType", title: "Settlement types" },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle>Add a setting</SectionTitle>
        <form action={addListValue} className="grid gap-3 md:grid-cols-2">
          <SelectField
            label="Settings"
            name="kind"
            required
            options={[
              { value: "category", label: "Category" },
              { value: "location", label: "Location" },
              { value: "booking", label: "Booking status" },
              { value: "payment", label: "Payment status" },
              { value: "settlementType", label: "Settlement type" },
            ]}
          />
          <Field label="New value" name="value" />
          <button className="btn md:col-span-2" type="submit">
            Add setting
          </button>
        </form>
      </Card>
      {groups.map((group) => (
        <Card key={group.kind}>
          <SectionTitle>{group.title}</SectionTitle>
          <ul className="grid gap-2 sm:grid-cols-2">
            {listOf(trip.lists, group.kind).map((value) => (
              <li key={value} className="rounded-xl bg-cream px-3 py-2">
                {value}
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
