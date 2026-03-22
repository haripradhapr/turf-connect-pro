import { supabase } from "@/integrations/supabase/client";
import type { Booking } from "./constants";

export async function getBookingsForDate(date: string): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("date", date)
    .neq("booking_status", "cancelled");
  if (error) throw error;
  return (data || []) as unknown as Booking[];
}

export async function getAllBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as unknown as Booking[];
}

export async function getBlockedSlots(date: string): Promise<string[]> {
  const { data, error } = await supabase
    .from("blocked_slots")
    .select("time_slot")
    .eq("date", date);
  if (error) throw error;
  return (data || []).map((r) => r.time_slot);
}

export async function addBooking(booking: Omit<Booking, "id" | "created_at">): Promise<Booking> {
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      customer_name: booking.customer_name,
      phone: booking.phone,
      date: booking.date,
      time_slot: booking.time_slot,
      sport: booking.sport,
      amount: booking.amount,
      payment_status: booking.payment_status,
      booking_status: booking.booking_status,
      user_id: booking.user_id,
    })
    .select()
    .single();
  if (error) throw error;
  return data as unknown as Booking;
}

export async function updateBookingStatus(id: string, status: Booking["booking_status"]) {
  const { error } = await supabase
    .from("bookings")
    .update({ booking_status: status })
    .eq("id", id);
  if (error) throw error;
}

export async function updatePaymentStatus(id: string, status: Booking["payment_status"]) {
  const updates: Record<string, string> = { payment_status: status };
  if (status === "paid") updates.booking_status = "confirmed";
  const { error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", id);
  if (error) throw error;
}

export async function addBlockedSlot(date: string, timeSlot: string) {
  const { error } = await supabase
    .from("blocked_slots")
    .insert({ date, time_slot: timeSlot });
  if (error) throw error;
}

export async function removeBlockedSlot(date: string, timeSlot: string) {
  const { error } = await supabase
    .from("blocked_slots")
    .delete()
    .eq("date", date)
    .eq("time_slot", timeSlot);
  if (error) throw error;
}

export async function isAdmin(userId: string): Promise<boolean> {
  const { data } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  return !!data;
}
