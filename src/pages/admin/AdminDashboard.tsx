import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogOut, Globe, MapPin, Hotel, Plane, Bus, Map, Package, Users, XCircle } from "lucide-react";
import CountriesAdmin from "@/components/admin/CountriesAdmin";
import CitiesAdmin from "@/components/admin/CitiesAdmin";
import HotelsAdmin from "@/components/admin/HotelsAdmin";
import AirlinesAdmin from "@/components/admin/AirlinesAdmin";
import BuslinesAdmin from "@/components/admin/BuslinesAdmin";
import FlightsAdmin from "@/components/admin/FlightsAdmin";
import BusesAdmin from "@/components/admin/BusesAdmin";
import PlacesAdmin from "@/components/admin/PlacesAdmin";
import PackagesAdmin from "@/components/admin/PackagesAdmin";
import CustomersAdmin from "@/components/admin/CustomersAdmin";
import CancellationsAdmin from "@/components/admin/CancellationsAdmin";

const AdminDashboard = () => {
  const { user, loading, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate("/login");
  }, [user, loading, isAdmin, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-primary text-primary-foreground shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="text-lg font-bold">Admin Dashboard</h1>
              <p className="text-xs opacity-80">Tour Agent Management</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="gap-2 text-primary-foreground hover:text-primary-foreground/80">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="countries" className="w-full">
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="countries" className="gap-1 text-xs"><Globe className="h-3 w-3" />Countries</TabsTrigger>
            <TabsTrigger value="cities" className="gap-1 text-xs"><MapPin className="h-3 w-3" />Cities</TabsTrigger>
            <TabsTrigger value="hotels" className="gap-1 text-xs"><Hotel className="h-3 w-3" />Hotels</TabsTrigger>
            <TabsTrigger value="airlines" className="gap-1 text-xs"><Plane className="h-3 w-3" />Airlines</TabsTrigger>
            <TabsTrigger value="buslines" className="gap-1 text-xs"><Bus className="h-3 w-3" />Buslines</TabsTrigger>
            <TabsTrigger value="flights" className="gap-1 text-xs"><Plane className="h-3 w-3" />Flights</TabsTrigger>
            <TabsTrigger value="buses" className="gap-1 text-xs"><Bus className="h-3 w-3" />Buses</TabsTrigger>
            <TabsTrigger value="places" className="gap-1 text-xs"><Map className="h-3 w-3" />Places</TabsTrigger>
            <TabsTrigger value="packages" className="gap-1 text-xs"><Package className="h-3 w-3" />Packages</TabsTrigger>
            <TabsTrigger value="customers" className="gap-1 text-xs"><Users className="h-3 w-3" />Customers</TabsTrigger>
            <TabsTrigger value="cancellations" className="gap-1 text-xs"><XCircle className="h-3 w-3" />Cancellations</TabsTrigger>
          </TabsList>

          <TabsContent value="countries"><CountriesAdmin /></TabsContent>
          <TabsContent value="cities"><CitiesAdmin /></TabsContent>
          <TabsContent value="hotels"><HotelsAdmin /></TabsContent>
          <TabsContent value="airlines"><AirlinesAdmin /></TabsContent>
          <TabsContent value="buslines"><BuslinesAdmin /></TabsContent>
          <TabsContent value="flights"><FlightsAdmin /></TabsContent>
          <TabsContent value="buses"><BusesAdmin /></TabsContent>
          <TabsContent value="places"><PlacesAdmin /></TabsContent>
          <TabsContent value="packages"><PackagesAdmin /></TabsContent>
          <TabsContent value="customers"><CustomersAdmin /></TabsContent>
          <TabsContent value="cancellations"><CancellationsAdmin /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
