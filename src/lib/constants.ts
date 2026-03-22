export const TURF_CONFIG = {
  name: "ARUN TURF",
  location: "Tharamangalam, Tamil Nadu",
  sports: ["Football", "Cricket"],
  operatingHours: { start: 6, end: 22 },
  slotDuration: 60,
  pricePerSlot: 1000,
  currency: "₹",
  phone: "+91 98765 43210",
  instagram: "https://www.instagram.com/reel/DCTkvi7yfdG/",
  mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3912.0!2d77.98!3d11.7!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba8f3a0!2sRVA+Cricket+Ground!5e0!3m2!1sen!2sin!4v1",
  mapDirectionsUrl: "https://maps.app.goo.gl/gEFYE5t7RkVm5ev29",
  address: "MXQ5+78C, Tharamangalam, Tamil Nadu 636502, India",
};

export type SlotStatus = "available" | "booked" | "blocked";

export interface TimeSlot {
  hour: number;
  label: string;
  status: SlotStatus;
}

export interface Booking {
  id: string;
  user_id: string | null;
  customer_name: string;
  phone: string;
  date: string;
  time_slot: string;
  sport: string;
  amount: number;
  payment_status: "paid" | "unpaid";
  booking_status: "pending" | "confirmed" | "cancelled";
  created_at: string;
}

export function generateTimeSlots(
  bookedSlots: string[] = [],
  blockedSlots: string[] = []
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (let h = TURF_CONFIG.operatingHours.start; h < TURF_CONFIG.operatingHours.end; h++) {
    const label = `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? "PM" : "AM"} – ${(h + 1) > 12 ? (h + 1) - 12 : h + 1}:00 ${(h + 1) >= 12 ? "PM" : "AM"}`;
    const key = `${h}:00`;
    let status: SlotStatus = "available";
    if (blockedSlots.includes(key)) status = "blocked";
    else if (bookedSlots.includes(key)) status = "booked";
    slots.push({ hour: h, label, status });
  }
  return slots;
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}
