// In-memory store (will be replaced with Supabase later)
import { Booking } from "./constants";

const STORAGE_KEY = "arun_turf_bookings";
const BLOCKED_KEY = "arun_turf_blocked";

function getBookings(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveBookings(bookings: Booking[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

export function getBlockedSlots(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(BLOCKED_KEY) || "{}");
  } catch {
    return {};
  }
}

export function setBlockedSlots(date: string, slots: string[]) {
  const all = getBlockedSlots();
  all[date] = slots;
  localStorage.setItem(BLOCKED_KEY, JSON.stringify(all));
}

export function getBookingsForDate(date: string): Booking[] {
  return getBookings().filter((b) => b.date === date && b.bookingStatus !== "cancelled");
}

export function getAllBookings(): Booking[] {
  return getBookings();
}

export function addBooking(booking: Omit<Booking, "id" | "createdAt">): Booking {
  const bookings = getBookings();
  const exists = bookings.some(
    (b) => b.date === booking.date && b.timeSlot === booking.timeSlot && b.bookingStatus !== "cancelled"
  );
  if (exists) throw new Error("Slot already booked");

  const newBooking: Booking = {
    ...booking,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  bookings.push(newBooking);
  saveBookings(bookings);
  return newBooking;
}

export function updateBookingStatus(id: string, status: Booking["bookingStatus"]) {
  const bookings = getBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx >= 0) {
    bookings[idx].bookingStatus = status;
    saveBookings(bookings);
  }
}

export function updatePaymentStatus(id: string, status: Booking["paymentStatus"]) {
  const bookings = getBookings();
  const idx = bookings.findIndex((b) => b.id === id);
  if (idx >= 0) {
    bookings[idx].paymentStatus = status;
    if (status === "paid") bookings[idx].bookingStatus = "confirmed";
    saveBookings(bookings);
  }
}

// Admin auth (simple, will be replaced with proper auth)
const ADMIN_KEY = "arun_turf_admin";
export function isAdminLoggedIn(): boolean {
  return sessionStorage.getItem(ADMIN_KEY) === "true";
}
export function adminLogin(email: string, password: string): boolean {
  // Demo credentials
  if (email === "admin@arunturf.com" && password === "admin123") {
    sessionStorage.setItem(ADMIN_KEY, "true");
    return true;
  }
  return false;
}
export function adminLogout() {
  sessionStorage.removeItem(ADMIN_KEY);
}
