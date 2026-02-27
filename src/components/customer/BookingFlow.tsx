import { useState, useMemo } from "react";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar, Users, Plane, Bus, CheckCircle, ArrowRight, ArrowLeft, Hotel } from "lucide-react";

interface BookingFlowProps {
  packageData: any;
  onClose: () => void;
  onSuccess: () => void;
}

const BookingFlow = ({ packageData, onClose, onSuccess }: BookingFlowProps) => {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const [startDate, setStartDate] = useState(packageData?._startDate || "");
  const [endDate, setEndDate] = useState(packageData?._endDate || "");
  const [adults, setAdults] = useState(packageData?.recommended_adults || 2);
  const [children, setChildren] = useState(packageData?.recommended_children || 0);
  const [transportType, setTransportType] = useState<"FLIGHT" | "BUS">(packageData?._transportType || "FLIGHT");
  const [transportOptions, setTransportOptions] = useState<any[]>([]);
  const [selectedTransportId, setSelectedTransportId] = useState(packageData?._selectedTransportId || "");
  const [hotels, setHotels] = useState<any[]>([]);
  const [selectedHotelId, setSelectedHotelId] = useState(packageData?._selectedHotelId || "");
  const [membership, setMembership] = useState<any>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<string>("none");

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("membership").select("*").eq("user_id", user.id).single(),
      supabase.from("offers").select("*"),
    ]).then(([memRes, offRes]) => {
      if (memRes.data) setMembership(memRes.data);
      if (offRes.data) setOffers(offRes.data);
    });
  }, [user]);

  useEffect(() => {
    if (!packageData?.destination_city_id) return;
    const cityId = packageData.destination_city_id;
    if (transportType === "FLIGHT") {
      supabase.from("flights").select("*, flight_airlines(airline_id, airlines(name, logo_path))").eq("city_id", cityId)
        .then(({ data }) => { if (data) setTransportOptions(data); });
    } else {
      supabase.from("buses").select("*, bus_buslines(busline_id, buslines(name, logo_path))").eq("city_id", cityId)
        .then(({ data }) => { if (data) setTransportOptions(data); });
    }
  }, [transportType, packageData]);

  useEffect(() => {
    if (!packageData?.destination_city_id) return;
    supabase.from("hotels").select("*").eq("city_id", packageData.destination_city_id)
      .then(({ data }) => { if (data) setHotels(data); });
  }, [packageData]);

  const calc = useMemo(() => {
    if (!startDate || !endDate) return null;
    const nights = Math.floor((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24));
    if (nights <= 0) return null;
    const days = nights + 1;

    const hotel = hotels.find(h => h.id === selectedHotelId);
    const hotelTotal = hotel ? hotel.price_per_night * nights : 0;

    let mealsTotal = 0;
    if (packageData?.includes_meals) {
      mealsTotal = (packageData.meals_price_adult_per_day * days * adults) + (packageData.meals_price_child_per_day * days * children);
    }

    const transport = transportOptions.find(t => t.id === selectedTransportId);
    let transportTotal = 0;
    if (transport) {
      transportTotal = (transport.price_per_adult * adults) + (transport.price_per_child * children);
      if (packageData?.includes_round_trip) transportTotal *= 2;
    }

    const subtotal = (packageData?.base_package_fee || 0) + hotelTotal + mealsTotal + transportTotal + (packageData?.transportation_base || 0);
    const tier = membership?.tier || "BRONZE";
    const discountAmount = tier === "GOLD" ? subtotal * 0.05 : 0;

    let offerDiscountAmount = 0;
    if (selectedOffer !== "none") {
      const offer = offers.find(o => o.code === selectedOffer);
      if (offer) {
        offerDiscountAmount = offer.type === "FLAT" ? offer.value : (subtotal - discountAmount) * offer.value;
      }
    }

    const finalTotal = Math.max(0, subtotal - discountAmount - offerDiscountAmount);
    return { nights, days, passengerTotal: adults + children, hotelTotal, mealsTotal, transportTotal, subtotal, discountAmount, offerDiscountAmount, finalTotal };
  }, [startDate, endDate, adults, children, selectedHotelId, selectedTransportId, selectedOffer, hotels, transportOptions, packageData, membership, offers]);

  const handleBook = async () => {
    if (!user || !calc) return;
    setLoading(true);
    const offerObj = selectedOffer !== "none" ? offers.find(o => o.code === selectedOffer) : null;

    const { data, error } = await supabase.rpc("create_booking", {
      p_user_id: user.id,
      p_destination_city_id: packageData.destination_city_id,
      p_booking_type: packageData.id ? "PACKAGE" : "CUSTOMIZE",
      p_start_date: startDate,
      p_end_date: endDate,
      p_adults: adults,
      p_children: children,
      p_selected_transport: transportType,
      p_selected_flight_id: transportType === "FLIGHT" ? selectedTransportId : null,
      p_selected_bus_id: transportType === "BUS" ? selectedTransportId : null,
      p_selected_package_id: packageData.id || null,
      p_selected_hotel_id: selectedHotelId,
      p_offer_code: selectedOffer !== "none" ? selectedOffer : null,
      p_subtotal: calc.subtotal,
      p_discount_amount: calc.discountAmount,
      p_offer_discount_amount: calc.offerDiscountAmount,
      p_offer_points_spent: offerObj?.points_cost || 0,
      p_final_total: calc.finalTotal,
    });

    setLoading(false);
    if (error) { toast.error(error.message); return; }
    const res = data as any;
    if (res?.error) { toast.error(res.error); return; }
    setResult(res);
    setStep(6);
    toast.success("Booking confirmed!");
  };

  const canProceed = () => {
    if (step === 1) return startDate && endDate && calc && calc.nights > 0;
    if (step === 2) return adults >= 1;
    if (step === 3) return !!selectedTransportId;
    if (step === 4) return !!selectedHotelId;
    return true;
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1 mb-4">
        {[1,2,3,4,5,6].map(s => (
          <div key={s} className={`h-1 flex-1 rounded-full ${s <= step ? "bg-primary" : "bg-muted"}`} />
        ))}
      </div>

      {step === 1 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" />Select Dates</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Start Date *</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} min={new Date().toISOString().split("T")[0]} /></div>
              <div><Label>End Date *</Label><Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} min={startDate || new Date().toISOString().split("T")[0]} /></div>
            </div>
            {calc && <p className="text-sm text-muted-foreground">{calc.nights} nights, {calc.days} days</p>}
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" />Passengers</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Adults *</Label><Input type="number" min={1} value={adults} onChange={e => setAdults(parseInt(e.target.value) || 1)} /></div>
              <div><Label>Children (under 8)</Label><Input type="number" min={0} value={children} onChange={e => setChildren(parseInt(e.target.value) || 0)} /></div>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2">{transportType === "FLIGHT" ? <Plane className="h-5 w-5" /> : <Bus className="h-5 w-5" />}Select Transport</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button variant={transportType === "FLIGHT" ? "default" : "outline"} onClick={() => { setTransportType("FLIGHT"); setSelectedTransportId(""); }}><Plane className="h-4 w-4 mr-1" />Flight</Button>
              <Button variant={transportType === "BUS" ? "default" : "outline"} onClick={() => { setTransportType("BUS"); setSelectedTransportId(""); }}><Bus className="h-4 w-4 mr-1" />Bus</Button>
            </div>
            {transportOptions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No {transportType.toLowerCase()}s available.</p>
            ) : (
              <div className="space-y-2">
                {transportOptions.map(t => {
                  const code = transportType === "FLIGHT" ? t.flight_code : t.bus_code;
                  const brands = transportType === "FLIGHT"
                    ? t.flight_airlines?.map((fa: any) => fa.airlines) || []
                    : t.bus_buslines?.map((bb: any) => bb.buslines) || [];
                  return (
                    <div key={t.id} className={`p-3 border rounded-lg cursor-pointer transition-colors ${selectedTransportId === t.id ? "border-primary bg-primary/5" : "hover:border-muted-foreground/30"}`}
                      onClick={() => setSelectedTransportId(t.id)}>
                      <div className="flex justify-between items-center">
                        <div><span className="font-mono text-sm font-medium">{code}</span><span className="text-sm text-muted-foreground ml-2">{t.from_city} → {t.to_city}</span></div>
                        <div className="text-right"><span className="text-sm font-medium">${Number(t.price_per_adult).toFixed(0)}/adult</span><span className="text-xs text-muted-foreground ml-2">{t.seats_available} seats</span></div>
                      </div>
                      {brands.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {brands.map((b: any, i: number) => (
                            <div key={i} className="flex items-center gap-1">
                              {b?.logo_path && <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${transportType === "FLIGHT" ? "airline-logos" : "busline-logos"}/${b.logo_path}`} alt={b.name} className="h-5 w-5 rounded-full object-cover" />}
                              <span className="text-xs text-muted-foreground">{b?.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Hotel className="h-5 w-5" />Select Hotel</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {hotels.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hotels available.</p>
            ) : hotels.map(h => (
              <div key={h.id} className={`p-3 border rounded-lg cursor-pointer flex gap-3 transition-colors ${selectedHotelId === h.id ? "border-primary bg-primary/5" : "hover:border-muted-foreground/30"}`}
                onClick={() => setSelectedHotelId(h.id)}>
                {h.photo_path && <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/hotel-photos/${h.photo_path}`} alt={h.name} className="w-20 h-16 rounded object-cover" />}
                <div className="flex-1">
                  <div className="font-medium">{h.name}</div>
                  <div className="text-xs text-muted-foreground">{"⭐".repeat(h.stars)} · ${Number(h.price_per_night).toFixed(0)}/night</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {step === 5 && calc && (
        <Card>
          <CardHeader><CardTitle>Review & Confirm</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {membership && membership.points > 0 && (
              <div>
                <Label>Redeem Offer (Your points: {membership.points.toLocaleString()})</Label>
                <Select value={selectedOffer} onValueChange={setSelectedOffer}>
                  <SelectTrigger><SelectValue placeholder="No offer" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No offer</SelectItem>
                    {offers.filter(o => membership.points >= o.points_cost).map(o => (
                      <SelectItem key={o.code} value={o.code}>{o.code} — {o.points_cost} pts → {o.type === "FLAT" ? `$${o.value} off` : `${o.value * 100}% off`}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Base Fee</span><span>${(packageData?.base_package_fee || 0).toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Hotel ({calc.nights} nights)</span><span>${calc.hotelTotal.toFixed(2)}</span></div>
              {calc.mealsTotal > 0 && <div className="flex justify-between"><span>Meals ({calc.days} days)</span><span>${calc.mealsTotal.toFixed(2)}</span></div>}
              <div className="flex justify-between"><span>Transport{packageData?.includes_round_trip ? " (round trip)" : ""}</span><span>${calc.transportTotal.toFixed(2)}</span></div>
              {packageData?.transportation_base > 0 && <div className="flex justify-between"><span>Transport Base</span><span>${Number(packageData.transportation_base).toFixed(2)}</span></div>}
              <hr className="border-border" />
              <div className="flex justify-between font-medium"><span>Subtotal</span><span>${calc.subtotal.toFixed(2)}</span></div>
              {calc.discountAmount > 0 && <div className="flex justify-between text-accent"><span>Gold Discount (5%)</span><span>-${calc.discountAmount.toFixed(2)}</span></div>}
              {calc.offerDiscountAmount > 0 && <div className="flex justify-between text-accent"><span>Offer Discount</span><span>-${calc.offerDiscountAmount.toFixed(2)}</span></div>}
              <hr className="border-border" />
              <div className="flex justify-between text-lg font-bold"><span>Final Total</span><span>${calc.finalTotal.toFixed(2)}</span></div>
            </div>
            <Button onClick={handleBook} disabled={loading} className="w-full" size="lg">{loading ? "Processing..." : "Confirm Booking"}</Button>
          </CardContent>
        </Card>
      )}

      {step === 6 && result && (
        <Card className="text-center">
          <CardContent className="py-8 space-y-4">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto" />
            <h2 className="text-2xl font-bold">Booking Confirmed!</h2>
            <p className="text-muted-foreground">Your booking code is:</p>
            <p className="text-3xl font-mono font-bold text-primary">{result.booking_code}</p>
            <div className="flex gap-4 justify-center text-sm">
              <Badge variant="secondary">+{result.points_earned} pts earned</Badge>
              <Badge variant="outline">Tier: {result.new_tier}</Badge>
            </div>
            <Button onClick={onSuccess} className="mt-4">Go to Profile</Button>
          </CardContent>
        </Card>
      )}

      {step < 6 && (
        <div className="flex justify-between">
          <Button variant="outline" onClick={step === 1 ? onClose : () => setStep(s => s - 1)}>
            <ArrowLeft className="h-4 w-4 mr-1" /> {step === 1 ? "Cancel" : "Back"}
          </Button>
          {step < 5 && (
            <Button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}>Next <ArrowRight className="h-4 w-4 ml-1" /></Button>
          )}
        </div>
      )}
    </div>
  );
};

export default BookingFlow;
