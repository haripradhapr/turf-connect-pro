import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TURF_CONFIG, generateTimeSlots, formatDate, type Booking } from "@/lib/constants";
import {
  getAllBookings, getBlockedSlots, addBlockedSlot, removeBlockedSlot,
  updateBookingStatus, isAdmin
} from "@/lib/booking-store";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, CalendarDays, BarChart3, Settings, X, Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

export default function AdminPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading, signIn, signOut } = useAuth();
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<"bookings" | "slots" | "revenue">("bookings");
  const [filterDate, setFilterDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [blockDate, setBlockDate] = useState<Date | undefined>();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedForDate, setBlockedForDate] = useState<string[]>([]);

  useEffect(() => {
    async function checkAdmin() {
      if (!user) { setChecking(false); return; }
      const admin = await isAdmin(user.id);
      setIsAdminUser(admin);
      setChecking(false);
    }
    if (!authLoading) checkAdmin();
  }, [user, authLoading]);

  useEffect(() => {
    if (isAdminUser) loadBookings();
  }, [isAdminUser, tab]);

  useEffect(() => {
    if (blockDate && isAdminUser) loadBlocked();
  }, [blockDate, isAdminUser]);

  async function loadBookings() {
    try { setBookings(await getAllBookings()); } catch {}
  }

  async function loadBlocked() {
    if (!blockDate) return;
    try { setBlockedForDate(await getBlockedSlots(formatDate(blockDate))); } catch {}
  }

  async function handleLogin() {
    setLoginLoading(true);
    try {
      await signIn(email, password);
      toast.success("Signed in!");
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    }
    setLoginLoading(false);
  }

  async function handleCancelBooking(id: string) {
    await updateBookingStatus(id, "cancelled");
    await loadBookings();
    toast.success("Booking cancelled");
  }

  async function handleConfirmBooking(id: string) {
    await updateBookingStatus(id, "confirmed");
    await loadBookings();
    toast.success("Booking confirmed");
  }

  async function toggleBlockSlot(hour: number) {
    if (!blockDate) return;
    const d = formatDate(blockDate);
    const key = `${hour}:00`;
    try {
      if (blockedForDate.includes(key)) {
        await removeBlockedSlot(d, key);
        toast.success("Slot unblocked");
      } else {
        await addBlockedSlot(d, key);
        toast.success("Slot blocked");
      }
      await loadBlocked();
    } catch (e: any) {
      toast.error(e.message || "Failed");
    }
  }

  const filteredBookings = bookings.filter((b) => {
    if (filterDate && b.date !== filterDate) return false;
    if (filterStatus && b.booking_status !== filterStatus) return false;
    return true;
  });

  const confirmedBookings = bookings.filter((b) => b.booking_status !== "cancelled");
  const today = formatDate(new Date());
  const dailyRevenue = confirmedBookings.filter((b) => b.date === today).reduce((s, b) => s + b.amount, 0);
  const totalRevenue = confirmedBookings.reduce((s, b) => s + b.amount, 0);

  if (authLoading || checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-xl p-8 max-w-sm w-full border border-border/50" style={{ animation: "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-center mb-1">Admin Login</h1>
          <p className="text-muted-foreground text-sm text-center mb-6">{TURF_CONFIG.name}</p>
          <div className="space-y-3">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@arunturf.com" />
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
            <Button className="w-full active:scale-[0.97] transition-transform" onClick={handleLogin} disabled={loginLoading}>
              {loginLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
            </Button>
          </div>
          <button className="mt-4 text-xs text-muted-foreground hover:text-foreground mx-auto block" onClick={() => navigate("/")}>← Back to site</button>
        </div>
      </div>
    );
  }

  if (!isAdminUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl shadow-xl p-8 max-w-sm w-full text-center border border-border/50">
          <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted-foreground text-sm mb-6">Your account does not have admin privileges.</p>
          <Button variant="outline" onClick={() => { signOut(); navigate("/"); }}>Back to Home</Button>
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
            <Button variant="ghost" size="icon" onClick={() => { signOut(); navigate("/"); }} className="active:scale-[0.95] transition-transform">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container py-6">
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

        {tab === "bookings" && (
          <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <Input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="sm:w-48" />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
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
                {filteredBookings.map((b) => (
                  <div key={b.id} className="bg-card rounded-xl border border-border/50 p-4 shadow-sm">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{b.customer_name}</p>
                        <p className="text-sm text-muted-foreground">{b.phone}</p>
                      </div>
                      <Badge variant={b.booking_status === "confirmed" ? "default" : b.booking_status === "cancelled" ? "destructive" : "secondary"}>
                        {b.booking_status}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mb-3">
                      <span>{b.date}</span>
                      <span>{b.time_slot}</span>
                      <span>{b.sport}</span>
                      <span className="font-medium text-foreground">{TURF_CONFIG.currency}{b.amount}</span>
                    </div>
                    {b.booking_status === "pending" && (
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

        {tab === "slots" && (
          <div>
            <h3 className="font-semibold mb-3">Select a date to manage slots</h3>
            <div className="bg-card rounded-xl border border-border/50 p-4 shadow-sm inline-block mb-6">
              <Calendar mode="single" selected={blockDate} onSelect={setBlockDate} disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))} className="pointer-events-auto" />
            </div>
            {blockDate && (
              <div>
                <h4 className="font-medium mb-3">{format(blockDate, "dd MMM yyyy")} — Toggle to block/unblock</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {generateTimeSlots([], blockedForDate).map((slot) => {
                    const isBlocked = slot.status === "blocked";
                    return (
                      <button key={slot.hour} onClick={() => toggleBlockSlot(slot.hour)} className={`rounded-xl p-3 text-sm font-medium transition-all duration-200 active:scale-[0.97] border ${isBlocked ? "bg-foreground text-primary-foreground border-foreground" : "bg-card border-border hover:border-primary"}`}>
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
