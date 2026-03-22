import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { TURF_CONFIG, generateTimeSlots, formatDate, type Booking } from "@/lib/constants";
import {
  getAllBookings, getBookingsForDate, getBlockedSlots, setBlockedSlots,
  updateBookingStatus, isAdminLoggedIn, adminLogin, adminLogout
} from "@/lib/booking-store";
import { LogOut, Lock, CalendarDays, BarChart3, Settings, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminPage() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(isAdminLoggedIn());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<"bookings" | "slots" | "revenue">("bookings");
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [blockDate, setBlockDate] = useState<Date | undefined>();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (authed) setBookings(getAllBookings());
  }, [authed, tab]);

  function handleLogin() {
    if (adminLogin(email, password)) {
      setAuthed(true);
      toast.success("Welcome, Admin!");
    } else {
      toast.error("Invalid credentials");
    }
  }

  function handleLogout() {
    adminLogout();
    setAuthed(false);
  }

  function handleCancelBooking(id: string) {
    updateBookingStatus(id, "cancelled");
    setBookings(getAllBookings());
    toast.success("Booking cancelled");
  }

  function handleConfirmBooking(id: string) {
    updateBookingStatus(id, "confirmed");
    setBookings(getAllBookings());
    toast.success("Booking confirmed");
  }

  function toggleBlockSlot(hour: number) {
    if (!blockDate) return;
    const d = formatDate(blockDate);
    const current = getBlockedSlots()[d] || [];
    const key = `${hour}:00`;
    const updated = current.includes(key) ? current.filter((s) => s !== key) : [...current, key];
    setBlockedSlots(d, updated);
    toast.success(current.includes(key) ? "Slot unblocked" : "Slot blocked");
  }

  const filteredBookings = bookings.filter((b) => {
    if (filterDate && b.date !== filterDate) return false;
    if (filterStatus && b.bookingStatus !== filterStatus) return false;
    return true;
  });

  // Revenue
  const confirmedBookings = bookings.filter((b) => b.bookingStatus !== "cancelled");
  const today = formatDate(new Date());
  const dailyRevenue = confirmedBookings.filter((b) => b.date === today).reduce((s, b) => s + b.amount, 0);
  const totalRevenue = confirmedBookings.reduce((s, b) => s + b.amount, 0);

  if (!authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-xl p-8 max-w-sm w-full border border-border/50" style={{ animation: "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-center mb-1">Admin Login</h1>
          <p className="text-muted-foreground text-sm text-center mb-6">{TURF_CONFIG.name}</p>
          <div className="space-y-3">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" placeholder="admin@arunturf.com" />
            </div>
            <div>
              <Label htmlFor="pw">Password</Label>
              <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1" placeholder="••••••••" onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
            </div>
            <Button className="w-full active:scale-[0.97] transition-transform" onClick={handleLogin}>Sign In</Button>
          </div>
          <button className="mt-4 text-xs text-muted-foreground hover:text-foreground mx-auto block" onClick={() => navigate("/")}>← Back to site</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container flex items-center justify-between h-14">
          <h1 className="font-bold text-lg">Dashboard</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")}>View Site</Button>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="active:scale-[0.95] transition-transform">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-xl p-1 mb-6">
          {([
            { key: "bookings" as const, icon: CalendarDays, label: "Bookings" },
            { key: "slots" as const, icon: Settings, label: "Block Slots" },
            { key: "revenue" as const, icon: BarChart3, label: "Revenue" },
          ]).map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                tab === key ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>

        {/* Bookings */}
        {tab === "bookings" && (
          <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="sm:w-48" placeholder="Filter by date" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {(filterDate || filterStatus) && (
                <Button variant="ghost" size="sm" onClick={() => { setFilterDate(""); setFilterStatus(""); }}>
                  <X className="w-4 h-4 mr-1" /> Clear
                </Button>
              )}
            </div>

            {filteredBookings.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No bookings found</p>
                <p className="text-sm">Bookings will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((b) => (
                  <div key={b.id} className="bg-card rounded-xl border border-border/50 p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{b.customerName}</p>
                        <p className="text-sm text-muted-foreground">{b.phone}</p>
                      </div>
                      <Badge variant={b.bookingStatus === "confirmed" ? "default" : b.bookingStatus === "cancelled" ? "destructive" : "secondary"}>
                        {b.bookingStatus}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mb-3">
                      <span>{b.date}</span>
                      <span>{b.timeSlot}</span>
                      <span>{b.sport}</span>
                      <span className="font-medium text-foreground">{TURF_CONFIG.currency}{b.amount}</span>
                    </div>
                    {b.bookingStatus === "pending" && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleConfirmBooking(b.id)} className="active:scale-[0.97] transition-transform">Confirm</Button>
                        <Button size="sm" variant="outline" onClick={() => handleCancelBooking(b.id)} className="active:scale-[0.97] transition-transform text-destructive hover:text-destructive">Cancel</Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Block Slots */}
        {tab === "slots" && (
          <div>
            <h3 className="font-semibold mb-3">Select a date to manage slots</h3>
            <div className="bg-card rounded-xl border border-border/50 p-4 shadow-sm inline-block mb-6">
              <Calendar
                mode="single"
                selected={blockDate}
                onSelect={setBlockDate}
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                className="pointer-events-auto"
              />
            </div>
            {blockDate && (
              <div>
                <h4 className="font-medium mb-3">{format(blockDate, "dd MMM yyyy")} — Toggle to block/unblock</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {generateTimeSlots([], getBlockedSlots()[formatDate(blockDate)] || []).map((slot) => {
                    const isBlocked = slot.status === "blocked";
                    return (
                      <button
                        key={slot.hour}
                        onClick={() => toggleBlockSlot(slot.hour)}
                        className={`rounded-xl p-3 text-sm font-medium transition-all duration-200 active:scale-[0.97] border ${
                          isBlocked
                            ? "bg-foreground text-primary-foreground border-foreground"
                            : "bg-card border-border hover:border-primary"
                        }`}
                      >
                        {slot.label}
                        <span className="block text-xs mt-0.5 opacity-70">{isBlocked ? "Blocked" : "Available"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Revenue */}
        {tab === "revenue" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card rounded-xl border border-border/50 p-6 shadow-sm">
              <p className="text-sm text-muted-foreground mb-1">Today's Revenue</p>
              <p className="text-3xl font-bold text-primary">{TURF_CONFIG.currency}{dailyRevenue.toLocaleString("en-IN")}</p>
            </div>
            <div className="bg-card rounded-xl border border-border/50 p-6 shadow-sm">
              <p className="text-sm text-muted-foreground mb-1">Total Bookings</p>
              <p className="text-3xl font-bold">{confirmedBookings.length}</p>
            </div>
            <div className="bg-card rounded-xl border border-border/50 p-6 shadow-sm">
              <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-primary">{TURF_CONFIG.currency}{totalRevenue.toLocaleString("en-IN")}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
