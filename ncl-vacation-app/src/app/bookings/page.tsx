import { BookingList } from "@/components/BookingList";
import { SectionTitle } from "@/components/ui";
import { loadTrip } from "@/lib/trip";

export default async function BookingsPage() {
  const trip = await loadTrip();

  return (
    <div className="space-y-4">
      <SectionTitle className="">Bookings</SectionTitle>
      <BookingList expenses={trip.expenses} />
    </div>
  );
}
