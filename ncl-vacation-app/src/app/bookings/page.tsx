import { BookingList } from "@/components/BookingList";
import { SectionTitle } from "@/components/ui";
import { CardViewProvider, ViewToggle } from "@/components/ViewToggle";
import { loadTrip } from "@/lib/trip";

export default async function BookingsPage() {
  const trip = await loadTrip();

  return (
    <CardViewProvider>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionTitle className="">Bookings</SectionTitle>
          <ViewToggle />
        </div>
        <BookingList expenses={trip.expenses} />
      </div>
    </CardViewProvider>
  );
}
