import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";
import { Plane, UserPlus, LogIn, List, LogOut } from "lucide-react";
import PublicPackages from "@/components/customer/PublicPackages";

const Landing = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <Logo size={96} className="mb-6" />
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-3 text-center">
          Tour Agent
        </h1>
        <p className="text-lg text-muted-foreground mb-10 text-center max-w-md">
          Discover amazing destinations. Book your dream trip today.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-sm">
          <Button asChild size="lg" className="gap-2">
            <Link to="/register">
              <UserPlus className="h-5 w-5" />
              Register
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="gap-2">
            <Link to="/login">
              <LogIn className="h-5 w-5" />
              Log In
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary" className="gap-2">
            <a href="#services">
              <List className="h-5 w-5" />
              Services
            </a>
          </Button>
          <Button asChild size="lg" variant="ghost" className="gap-2">
            <Link to="/goodbye">
              <LogOut className="h-5 w-5" />
              Exit
            </Link>
          </Button>
        </div>
      </div>

      {/* Packages Browse Section */}
      <section id="services" className="bg-card py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-primary mb-2 text-center">Browse Our Packages</h2>
          <p className="text-muted-foreground text-center mb-8">Explore destinations — log in to book your trip!</p>
          <PublicPackages />
        </div>
      </section>

      {/* Services Section */}
      <section className="bg-background py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-primary mb-8">Our Services</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Plane, title: "Flight & Bus Bookings", desc: "Choose from hundreds of flights and buses to your dream destination." },
              { icon: List, title: "Curated Packages", desc: "Group, individual, and family packages with hotels, meals, and transport." },
              { icon: UserPlus, title: "Voyager Club", desc: "Earn points, unlock tiers, and enjoy exclusive discounts on every trip." },
            ].map((s, i) => (
              <div key={i} className="bg-card rounded-xl p-6 shadow-sm border">
                <s.icon className="h-10 w-10 text-accent mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
