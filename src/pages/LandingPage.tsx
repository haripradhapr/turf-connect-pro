import { TURF_CONFIG } from "@/lib/constants";
import heroImage from "@/assets/hero-turf.jpg";
import { MapPin, Clock, IndianRupee, Phone, ChevronDown, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ScrollReveal } from "@/components/ScrollReveal";

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">AT</span>
            </div>
            <span className="font-bold text-lg tracking-tight">{TURF_CONFIG.name}</span>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  Logout
                </Button>
                <Button variant="ghost" size="sm" onClick={() => navigate("/admin")}>
                  Admin
                </Button>
              </>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>
                Login
              </Button>
            )}
            <Button size="sm" onClick={() => navigate(user ? "/book" : "/auth")} className="active:scale-[0.97] transition-transform">
              Book Now
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0 mt-16">
          <img src={heroImage} alt="Arun Turf - Cricket and Football ground in Tharamangalam" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/50 to-foreground/20" />
        </div>
        <div className="relative container flex flex-col items-start justify-end min-h-[85vh] pb-16 pt-32">
          <div className="max-w-xl" style={{ animation: "fade-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary-foreground text-xs font-medium mb-4">
              <MapPin className="w-3 h-3" />
              {TURF_CONFIG.location}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-primary-foreground leading-[1.05] tracking-tight mb-4">
              Your Game,{" "}
              <span className="text-secondary">Your Turf.</span>
            </h1>
            <p className="text-primary-foreground/80 text-base sm:text-lg mb-8 max-w-md leading-relaxed">
              Book your slot at {TURF_CONFIG.name} — premium turf for Football & Cricket at RVA Cricket Ground, {TURF_CONFIG.location}.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                onClick={() => navigate(user ? "/book" : "/auth")}
                className="text-base px-8 active:scale-[0.97] transition-transform shadow-lg shadow-primary/25"
              >
                Book a Slot — {TURF_CONFIG.currency}{TURF_CONFIG.pricePerSlot}/hr
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => document.getElementById("info")?.scrollIntoView({ behavior: "smooth" })}
                className="text-base bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20 active:scale-[0.97] transition-transform"
              >
                Learn More <ChevronDown className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Info Cards */}
      <section id="info" className="py-20 bg-background">
        <div className="container">
          <ScrollReveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12 tracking-tight">
              Everything You Need to Play
            </h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Clock, title: "Open Daily", desc: "6:00 AM – 10:00 PM", delay: 0 },
              { icon: IndianRupee, title: `${TURF_CONFIG.currency}${TURF_CONFIG.pricePerSlot}/hour`, desc: "Flat rate, no hidden charges", delay: 80 },
              { icon: MapPin, title: TURF_CONFIG.location, desc: TURF_CONFIG.address, delay: 160 },
              { icon: Phone, title: "Call Us", desc: TURF_CONFIG.phone, delay: 240 },
            ].map(({ icon: Icon, title, desc, delay }) => (
              <ScrollReveal key={title} delay={delay}>
                <div className="glass-card rounded-xl p-6 hover:shadow-xl transition-shadow duration-300 group">
                  <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    <Icon className="w-5 h-5 text-accent-foreground group-hover:text-primary-foreground transition-colors duration-300" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{title}</h3>
                  <p className="text-muted-foreground text-sm">{desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Sports */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <ScrollReveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12 tracking-tight">
              Sports Available
            </h2>
          </ScrollReveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {TURF_CONFIG.sports.map((sport, i) => (
              <ScrollReveal key={sport} delay={i * 100}>
                <div className="bg-card rounded-xl p-8 text-center shadow-md hover:shadow-lg transition-shadow duration-300 border border-border/50">
                  <div className="text-4xl mb-3">{sport === "Football" ? "⚽" : "🏏"}</div>
                  <h3 className="font-bold text-xl mb-2">{sport}</h3>
                  <p className="text-muted-foreground text-sm">
                    {sport === "Football" ? "5-a-side or 7-a-side matches" : "Full pitch for nets & matches"}
                  </p>
                  <Button className="mt-4 active:scale-[0.97] transition-transform" onClick={() => navigate(user ? "/book" : "/auth")}>
                    Book {sport}
                  </Button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="py-20 bg-background">
        <div className="container">
          <ScrollReveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2 tracking-tight">Find Us</h2>
            <p className="text-muted-foreground text-center mb-8 text-sm">{TURF_CONFIG.address}</p>
          </ScrollReveal>
          <ScrollReveal delay={100}>
            <div className="rounded-xl overflow-hidden shadow-lg border border-border/50 max-w-4xl mx-auto aspect-video">
              <iframe
                src={TURF_CONFIG.mapUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="RVA Cricket Ground - Arun Turf Location"
              />
            </div>
            <div className="text-center mt-4">
              <a
                href={TURF_CONFIG.mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary font-medium hover:underline text-sm"
              >
                <MapPin className="w-4 h-4" /> Get Directions on Google Maps
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-foreground text-primary-foreground">
        <div className="container text-center space-y-3">
          <div className="flex items-center justify-center gap-4">
            <a
              href={TURF_CONFIG.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary-foreground/70 hover:text-primary-foreground transition-colors text-sm"
            >
              <Instagram className="w-4 h-4" /> Follow us on Instagram
            </a>
          </div>
          <p className="text-sm opacity-70">
            © {new Date().getFullYear()} {TURF_CONFIG.name}, {TURF_CONFIG.location}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
