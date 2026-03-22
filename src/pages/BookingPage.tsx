import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TURF_CONFIG, generateTimeSlots, formatDate, type TimeSlot } from "@/lib/constants";
import { getBookingsForDate, getBlockedSlots, addBooking } from "@/lib/booking-store";
import { useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Step = "date" | "slot" | "details";

export default function BookingPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState<Step>("date");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [selectedSport, setSelectedSport] = useState(TURF_CONFIG.sports[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [slots, setSlots] = useState<TimeSlot[]>([]);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const dateStr = selectedDate ? formatDate(selectedDate) : "";

  // Load slots when date changes
  useEffect(() => {
    if (!dateStr) { setSlots([]); return; }
    async function loadSlots() {
      const [bookings, blocked] = await Promise.all([
        getBookingsForDate(dateStr),
        getBlockedSlots(dateStr),
      ]);
      const bookedSlotKeys = bookings.map((b) => b.time_slot);
      setSlots(generateTimeSlots(bookedSlotKeys, blocked));
    }
    loadSlots();
  }, [dateStr]);

  const phoneRegex = /^[6-9]\d{9}$/;

  function handleDateSelect(date: Date | undefined) {
    setSelectedDate(date);
    setSelectedSlot(null);
    if (date) setStep("slot");
  }

  function handleSlotSelect(slot: TimeSlot) {
    if (slot.status !== "available") return;
    setSelectedSlot(slot);
    setStep("details");
  }

  async function handleBook() {
    if (!name.trim()) { toast.error("Please enter your name"); return; }
    if (!phoneRegex.test(phone)) { toast.error("Enter a valid 10-digit Indian phone number"); return; }
    if (!selectedDate || !selectedSlot || !user) return;

    setLoading(true);
    try {
      await addBooking({
        customer_name: name.trim(),
        phone,
        date: dateStr,
        time_slot: `${selectedSlot.hour}:00`,
        sport: selectedSport,
        amount: TURF_CONFIG.pricePerSlot,
        payment_status: "unpaid",
        booking_status: "pending",
        user_id: user.id,
      });
      setConfirmed(true);
      toast.success("Booking confirmed!");
    } catch (e: any) {
      toast.error(e.message || "Booking failed");
    }
    setLoading(false);
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-xl p-8 max-w-md w-full text-center border border-border/50" style={{ animation: "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Check className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
          <p className="text-muted-foreground mb-6">Your slot has been reserved.</p>
          <div className="bg-muted rounded-xl p-4 text-left space-y-2 text-sm mb-6">
            <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{name}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="font-medium">{selectedDate && format(selectedDate, "dd MMM yyyy")}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="font-medium">{selectedSlot?.label}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Sport</span><span className="font-medium">{selectedSport}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-bold text-primary">{TURF_CONFIG.currency}{TURF_CONFIG.pricePerSlot}</span></div>
          </div>
          <Button className="w-full active:scale-[0.97] transition-transform" onClick={() => navigate("/")}>
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container flex items-center h-14 gap-3">
          <Button variant="ghost" size="icon" onClick={() => step === "date" ? navigate("/") : setStep(step === "details" ? "slot" : "date")} className="active:scale-[0.95] transition-transform">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg">Book a Slot</h1>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            {(["date", "slot", "details"] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                {i > 0 && <div className="w-4 h-px bg-border" />}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                  s === step ? "bg-primary text-primary-foreground" :
                  (["date", "slot", "details"].indexOf(step) > i) ? "bg-primary/20 text-primary" :
                  "bg-muted text-muted-foreground"
                }`}>{i + 1}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div className="container py-6 max-w-lg mx-auto">
        <div className="flex gap-2 mb-6">
          {TURF_CONFIG.sports.map((sport) => (
            <button
              key={sport}
              onClick={() => setSelectedSport(sport)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.97] ${
                selectedSport === sport
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {sport === "Football" ? "⚽ " : "🏏 "}{sport}
            </button>
          ))}
        </div>

        {step === "date" && (
          <div style={{ animation: "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
            <h2 className="text-xl font-bold mb-4">Select Date</h2>
            <div className="bg-card rounded-xl shadow-md border border-border/50 p-4 flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                className="pointer-events-auto"
              />
            </div>
          </div>
        )}

        {step === "slot" && (
          <div style={{ animation: "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
            <h2 className="text-xl font-bold mb-1">Select Time</h2>
            <p className="text-muted-foreground text-sm mb-4">
              {selectedDate && format(selectedDate, "EEEE, dd MMM yyyy")}
            </p>
            <div className="flex items-center gap-4 mb-4 text-xs">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-slot-available" /> Available</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-slot-booked" /> Booked</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-slot-blocked" /> Blocked</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {slots.map((slot) => (
                <button
                  key={slot.hour}
                  disabled={slot.status !== "available"}
                  onClick={() => handleSlotSelect(slot)}
                  className={`rounded-xl p-3.5 text-sm font-medium transition-all duration-200 active:scale-[0.97] border ${
                    slot.status === "available"
                      ? "bg-card border-primary/20 text-foreground hover:border-primary hover:shadow-md"
                      : slot.status === "booked"
                      ? "bg-slot-booked/10 border-slot-booked/20 text-slot-booked cursor-not-allowed line-through"
                      : "bg-muted border-border text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === "details" && (
          <div style={{ animation: "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
            <h2 className="text-xl font-bold mb-1">Your Details</h2>
            <p className="text-muted-foreground text-sm mb-6">
              {selectedDate && format(selectedDate, "dd MMM")} · {selectedSlot?.label} · {selectedSport}
            </p>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <div className="flex mt-1.5">
                  <div className="flex items-center px-3 bg-muted rounded-l-lg border border-r-0 border-input text-sm text-muted-foreground">+91</div>
                  <Input
                    id="phone"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="rounded-l-none"
                    type="tel"
                  />
                </div>
              </div>
              <div className="bg-muted/50 rounded-xl p-4 flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Amount</span>
                <span className="text-xl font-bold text-primary">{TURF_CONFIG.currency}{TURF_CONFIG.pricePerSlot}</span>
              </div>
              <Button
                className="w-full h-12 text-base active:scale-[0.97] transition-transform shadow-lg shadow-primary/20"
                onClick={handleBook}
                disabled={loading}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Booking"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Payment can be made at the venue
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
