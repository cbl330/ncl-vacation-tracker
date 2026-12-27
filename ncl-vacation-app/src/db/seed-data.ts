export const CATEGORIES = [
  "Cruise Fare",
  "Cruise Packages",
  "Specialty Dining",
  "Excursions",
  "Hotels",
  "Airfare",
  "Rental Cars",
  "Ground Transportation",
  "Food",
  "Tour Tickets",
  "Souvenirs",
  "Travel Insurance",
  "Miscellaneous",
];

export const LOCATIONS = [
  "London",
  "Belgium",
  "Amsterdam",
  "Bergen",
  "Alesund",
  "Geiranger",
  "Akureyri",
  "Isafjordur",
  "Reykjavik",
  "At Sea",
  "Other",
];

export const BOOKING = ["Not Booked", "Researching", "Planned", "Booked", "Cancelled"];
export const PAYMENT = ["Not Paid", "Partially Paid", "Paid in Full", "Refunded"];
export const PEOPLE = ["Liz", "Bryce"];
export const RESPONSIBLE = ["Liz", "Bryce", "Both"];
export const SETTLEMENT_TYPES = ["Non-vacation item", "Cash payback"];

type Migrated = [
  string,
  string,
  string,
  number | null,
  number | null,
  string,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  string,
  string,
  string | null,
  string | null,
  string,
];

export const MIGRATED: Migrated[] = [
  ["Cruise fare, Norwegian Prima (11 days, London to Iceland)", "Cruise Fare", "At Sea", 6200, null, "Both", 3100, 3100, 125, 125, null, "Booked", "Partially Paid", null, null, "The two $125 cruise deposits are recorded as payments on this fare so the fare is not counted twice."],
  ["NCL package (open bar, Starbucks, 4 specialty meals, daily service charges)", "Cruise Packages", "At Sea", 1100, 1100, "Both", 550, 550, 1100, 0, null, "Booked", "Paid in Full", null, null, ""],
  ["Delta Premium Fully Refundable", "Airfare", "", 7405, 7405, "Both", 3702.5, 3702.5, 7405, 0, null, "Booked", "Paid in Full", null, null, ""],
  ["London Hotel (2 nights)", "Hotels", "London", 756.4, null, "Both", 378.2, 378.2, null, null, null, "Booked", "Not Paid", null, null, ""],
  ["London Transportation", "Ground Transportation", "London", 112.13, null, "Both", 56.07, 56.06, null, null, null, "Booked", "Not Paid", null, null, "Original category was Misc: Transportation."],
  ["Specialty Dining (4 additional nights)", "Specialty Dining", "At Sea", 150, null, "Bryce", 0, 150, null, null, null, "Not Booked", "Not Paid", null, null, ""],
  ["Deep Tissue Massage (Bryce)", "Cruise Packages", "At Sea", 286.6, 286.6, "Bryce", 0, 286.6, 0, 286.6, null, "Booked", "Paid in Full", null, null, "Original description: Deep Tissue Message."],
  ["Thermal Suite Pass", "Cruise Packages", "At Sea", 600, null, "Both", 300, 300, null, null, null, "Not Booked", "Not Paid", null, null, ""],
  ["Souvenirs", "Souvenirs", "", 2500, null, "Bryce", 0, 2500, null, null, null, "Not Booked", "Not Paid", null, null, "Original allocation was 100% Bryce. Confirm if this should stay Bryce-only."],
  ["Travel Insurance", "Travel Insurance", "", 644.84, null, "Both", 322.42, 322.42, null, null, null, "Not Booked", "Not Paid", null, null, "Original category was Misc: Other."],
  ["Iceland Hotels (2 nights)", "Hotels", "Reykjavik", 534, null, "Both", 267, 267, null, null, 534, "Booked", "Paid in Full", null, null, "Original sheet recorded $534 paid but did not say who paid. Amount is in Unassigned Paid until you assign it."],
  ["Iceland Condo (Bryce Share)", "Hotels", "Reykjavik", 171, null, "Bryce", 0, 171, null, null, null, "Booked", "Not Paid", null, null, ""],
  ["Iceland Condo (Liz Share)", "Hotels", "Reykjavik", 171, null, "Liz", 171, 0, null, null, null, "Booked", "Not Paid", null, null, ""],
  ["Isafjordur - Europcar Car Rental", "Rental Cars", "Isafjordur", 347.94, 347.94, "Both", 173.97, 173.97, 347.94, 0, null, "Booked", "Paid in Full", null, null, ""],
  ["Akureyri - Avis Car Rental", "Rental Cars", "Akureyri", 308, null, "Both", 154, 154, null, null, 281, "Booked", "Partially Paid", null, null, "Original sheet recorded $281 paid but did not say who paid. Amount is in Unassigned Paid until you assign it."],
  ["Zeebrugge Ghent Odyssey Excursion NCL (Liz)", "Excursions", "Belgium", 120, null, "Liz", 120, 0, null, null, null, "Not Booked", "Not Paid", null, null, "Original Bryce % was 100%, which did not match the Liz label. Allocated to Liz."],
  ["Zeebrugge Ghent Odyssey Excursion NCL (Bryce)", "Excursions", "Belgium", null, null, "Bryce", 0, null, null, null, null, "Researching", "Not Paid", null, null, "Original row was labeled Chris and had no cost."],
  ["Amsterdam Excursion - Bus Transport", "Excursions", "Amsterdam", 240, 240, "Both", 120, 120, 240, 0, null, "Booked", "Paid in Full", null, null, ""],
  ["Amsterdam Excursion - Anne Frank House", "Excursions", "Amsterdam", 227.28, 227.28, "Both", 113.64, 113.64, 0, 227.28, null, "Booked", "Paid in Full", null, null, ""],
  ["Bergen Excursion", "Excursions", "Bergen", null, null, "Both", null, null, null, null, null, "Researching", "Not Paid", null, null, "Placeholder from the original draft."],
  ["Bergen Excursion (second option)", "Excursions", "Bergen", null, null, "Both", null, null, null, null, null, "Researching", "Not Paid", null, null, "Placeholder from the original draft."],
  ["Geiranger Excursion - Travis Plan", "Excursions", "Geiranger", 187, null, "Bryce", 0, 187, null, null, null, "Not Booked", "Not Paid", null, null, "Original spelling was Gairanger. Original allocation was 100% Bryce."],
  ["Geiranger Excursion - Travis Plan (second traveler)", "Excursions", "Geiranger", 187, null, "Bryce", 0, 187, null, null, null, "Not Booked", "Not Paid", null, null, "Original allocation was 100% Bryce. Confirm who this ticket is for."],
  ["Alesund Excursion - Viator", "Excursions", "Alesund", 370, null, "Both", 185, 185, null, null, null, "Not Booked", "Not Paid", null, null, "Original spelling was Alesund Excusion."],
  ["Iceland Car Rental", "Rental Cars", "Reykjavik", 595, null, "Both", 297.5, 297.5, null, null, 595, "Booked", "Paid in Full", null, null, "Original sheet recorded $595 paid but did not say who paid. Amount is in Unassigned Paid until you assign it."],
  ["Swedish Massage (Bryce)", "Cruise Packages", "At Sea", 229.2, 229.2, "Bryce", 0, 229.2, 0, 229.2, null, "Booked", "Paid in Full", null, null, "Original description: Swedish Message."],
  ["Deep Tissue Massage (Liz)", "Cruise Packages", "At Sea", 286.8, 286.8, "Liz", 286.8, 0, 286.8, 0, null, "Booked", "Paid in Full", null, null, "Original sheet listed this twice. Kept one row and allocated it to Liz."],
  ["UK ETA (Liz)", "Miscellaneous", "London", 26.58, 26.58, "Liz", 26.58, 0, 26.58, 0, null, "Booked", "Paid in Full", null, null, ""],
  ["Gas for rental cars", "Ground Transportation", "Reykjavik", null, null, "Both", null, null, null, null, null, "Not Booked", "Not Paid", null, null, "Placeholder from the original draft."],
];

export function moneyOrNull(value: number | null): string | null {
  return value === null ? null : value.toFixed(2);
}

export function expenseCode(index: number): string {
  return `E${String(index).padStart(2, "0")}`;
}
