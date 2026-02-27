import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Wand2, MapPin, Hotel, Plane, Bus, CheckCircle, AlertTriangle } from "lucide-react";
import BookingFlow from "./BookingFlow";

const CustomizeTab = () => {
  const { user } = useAuth();
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [flights, setFlights] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);

  const [countryId, setCountryId] = useState("");
  const [cityId, setCityId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [adultCount, setAdultCount] = useState(2);
  const [childCount, setChildCount] = useState(0);
  const [spendLimit, setSpendLimit] = useState(500);
  const [includeMeals, setIncludeMeals] = useState(true);
  const [roundTrip, setRoundTrip] = useState(false);

  const [plans, setPlans] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [bookingPlan, setBookingPlan] = useState<any>(null);

  useEffect(() => {
    supabase.from("countries").select("id, name").order("name").then(({ data }) => { if (data) setCountries(data); });
  }, []);

  useEffect(() => {
    if (!countryId) { setCities([]); return; }
    supabase.from("cities").select("id, name, photo_path").eq("country_id", countryId).order("name")
      .then(({ data }) => { if (data) setCities(data); });
  }, [countryId]);

  useEffect(() => {
    if (!cityId) return;
    Promise.all([
      supabase.from("hotels").select("*").eq("city_id", cityId).order("price_per_night"),
      supabase.from("flights").select("*").eq("city_id", cityId),
      supabase.from("buses").select("*").eq("city_id", cityId),
    ]).then(([h, f, b]) => {
      if (h.data) setHotels(h.data);
      if (f.data) setFlights(f.data);
      if (b.data) setBuses(b.data);
    });
  }, [cityId]);

  const generatePlans = () => {
    if (!startDate || !endDate || !cityId) { toast.error("Please fill all fields"); return; }
    const nights = Math.floor((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000*60*60*24));
    if (nights <= 0) { toast.error("Invalid dates"); return; }
    if (spendLimit < 200) { toast.error("Spend limit must be at least $200"); return; }

    const days = nights + 1;
    const results: any[] = [];

    const mealsPerDay = includeMeals ? 25 : 0; // default estimate
    const mealsCost = mealsPerDay * days * (adultCount + childCount * 0.5);

    for (const hotel of hotels) {
      const hotelCost = hotel.price_per_night * nights;
      const allTransport = [
        ...flights.map(f => ({ ...f, ttype: "FLIGHT" as const })),
        ...buses.map(b => ({ ...b, ttype: "BUS" as const })),
      ];

      for (const t of allTransport) {
        let transportCost = (t.price_per_adult * adultCount) + (t.price_per_child * childCount);
        if (roundTrip) transportCost *= 2;

        const total = hotelCost + mealsCost + transportCost;
        const overLimit = total - spendLimit;

        results.push({
          hotel,
          transport: t,
          transportType: t.ttype,
          hotelCost,
          mealsCost,
          transportCost,
          total,
          overLimit,
          withinLimit: overLimit <= 0,
        });
      }
    }

    results.sort((a, b) => {
      if (a.withinLimit && !b.withinLimit) return -1;
      if (!a.withinLimit && b.withinLimit) return 1;
      return a.total - b.total;
    });

    setPlans(results.slice(0, 10));
    setShowResults(true);
  };

  const selectPlan = (plan: any) => {
    const nights = Math.floor((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000*60*60*24));
    setBookingPlan({
      id: null,
      destination_city_id: cityId,
      base_package_fee: 0,
      includes_meals: includeMeals,
      meals_price_adult_per_day: includeMeals ? 25 : 0,
      meals_price_child_per_day: includeMeals ? 15 : 0,
      includes_round_trip: roundTrip,
      transportation_base: 0,
      recommended_adults: adultCount,
      recommended_children: childCount,
      _selectedHotelId: plan.hotel.id,
      _selectedTransportId: plan.transport.id,
      _transportType: plan.transportType,
      _startDate: startDate,
      _endDate: endDate,
    });
  };

  if (bookingPlan) {
    return (
      <div className="max-w-2xl mx-auto">
        <BookingFlow
          packageData={bookingPlan}
          onClose={() => setBookingPlan(null)}
          onSuccess={() => { setBookingPlan(null); setShowResults(false); }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Wand2 className="h-5 w-5" />Build Your Dream Trip</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Country *</Label>
              <Select value={countryId} onValueChange={(v) => { setCountryId(v); setCityId(""); }}>
                <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
                <SelectContent>{countries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>City *</Label>
              <Select value={cityId} onValueChange={setCityId}>
                <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                <SelectContent>{cities.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Start Date *</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} min={new Date().toISOString().split("T")[0]} /></div>
            <div><Label>End Date *</Label><Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate || undefined} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Adults *</Label><Input type="number" min={1} value={adultCount} onChange={e => setAdultCount(parseInt(e.target.value)||1)} /></div>
            <div><Label>Children (under 8)</Label><Input type="number" min={0} value={childCount} onChange={e => setChildCount(parseInt(e.target.value)||0)} /></div>
          </div>
          <div>
            <Label>Comfort Spend Limit ($) *</Label>
            <Input type="number" min={200} value={spendLimit} onChange={e => setSpendLimit(parseInt(e.target.value)||200)} />
            <p className="text-xs text-muted-foreground mt-1">Minimum $200</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"><Switch checked={includeMeals} onCheckedChange={setIncludeMeals} /><Label>Include Meals</Label></div>
            <div className="flex items-center gap-2"><Switch checked={roundTrip} onCheckedChange={setRoundTrip} /><Label>Round Trip</Label></div>
          </div>
          <Button onClick={generatePlans} className="w-full" size="lg">
            <Wand2 className="h-4 w-4 mr-2" /> Find Plans
          </Button>
        </CardContent>
      </Card>

      {showResults && (
        <Card>
          <CardHeader><CardTitle>Your Personalized Plans</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {plans.length === 0 ? (
              <p className="text-muted-foreground">No plans found. Try adjusting your criteria.</p>
            ) : plans.map((plan, i) => (
              <div key={i} className={`p-4 border rounded-lg ${plan.withinLimit ? "border-green-200 bg-green-50/50" : "border-orange-200 bg-orange-50/50"}`}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      <Hotel className="h-4 w-4" /> {plan.hotel.name}
                      <span className="text-xs text-muted-foreground">{"⭐".repeat(plan.hotel.stars)}</span>
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      {plan.transportType === "FLIGHT" ? <Plane className="h-3 w-3" /> : <Bus className="h-3 w-3" />}
                      {plan.transport.from_city} → {plan.transport.to_city}
                      <span className="ml-1 font-mono text-xs">({plan.transportType === "FLIGHT" ? plan.transport.flight_code : plan.transport.bus_code})</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">${plan.total.toFixed(0)}</div>
                    {plan.withinLimit ? (
                      <Badge variant="secondary" className="text-xs gap-1"><CheckCircle className="h-3 w-3" />Within limit</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-xs gap-1"><AlertTriangle className="h-3 w-3" />Over by ${plan.overLimit.toFixed(0)}</Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 text-xs text-muted-foreground mb-2">
                  <span>Hotel: ${plan.hotelCost.toFixed(0)}</span>
                  {plan.mealsCost > 0 && <span>Meals: ${plan.mealsCost.toFixed(0)}</span>}
                  <span>Transport: ${plan.transportCost.toFixed(0)}</span>
                </div>
                <Button size="sm" onClick={() => selectPlan(plan)} className="w-full">
                  Select This Plan
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CustomizeTab;
