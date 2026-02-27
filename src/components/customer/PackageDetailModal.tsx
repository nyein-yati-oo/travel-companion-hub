import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, Hotel, Map, Plane, Bus, Utensils, RotateCcw, CheckCircle } from "lucide-react";
import { useEffect } from "react";

interface PackageDetailModalProps {
  pkg: any;
  open: boolean;
  onClose: () => void;
}

const PackageDetailModal = ({ pkg, open, onClose }: PackageDetailModalProps) => {
  const [hotels, setHotels] = useState<any[]>([]);
  const [places, setPlaces] = useState<any[]>([]);
  const [transportOptions, setTransportOptions] = useState<any[]>([]);

  useEffect(() => {
    if (!open || !pkg) return;
    Promise.all([
      supabase.from("package_hotels").select("hotel_id, hotels(*)").eq("package_id", pkg.id),
      supabase.from("package_places").select("place_id, places(*)").eq("package_id", pkg.id),
      supabase.from("package_transport_options").select("*, flights(*, flight_airlines(airlines(name, logo_path))), buses(*, bus_buslines(buslines(name, logo_path)))").eq("package_id", pkg.id),
    ]).then(([h, p, t]) => {
      if (h.data) setHotels(h.data.map((x: any) => x.hotels));
      if (p.data) setPlaces(p.data.map((x: any) => x.places));
      if (t.data) setTransportOptions(t.data);
    });
  }, [open, pkg]);

  if (!pkg) return null;

  const city = pkg.cities as any;
  const country = city?.countries as any;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{pkg.title}</DialogTitle>
        </DialogHeader>

        {/* Cover */}
        {pkg.cover_photo_path && (
          <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/package-covers/${pkg.cover_photo_path}`}
            alt={pkg.title} className="w-full h-48 object-cover rounded-lg" />
        )}

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" /> {city?.name}, {country?.name}
          </div>
          <div className="flex gap-2 flex-wrap">
            <Badge>{pkg.package_type}</Badge>
            <Badge variant="outline">{pkg.duration_days} days</Badge>
            <Badge variant="outline">{pkg.recommended_adults}A + {pkg.recommended_children}C</Badge>
          </div>

          {/* What's included */}
          <div>
            <h4 className="font-semibold mb-2">What's Included</h4>
            <div className="flex gap-3 flex-wrap">
              {pkg.includes_hotel && <Badge variant="secondary" className="gap-1"><Hotel className="h-3 w-3" />Hotel</Badge>}
              {pkg.includes_transportation && <Badge variant="secondary" className="gap-1"><Plane className="h-3 w-3" />Transport</Badge>}
              {pkg.includes_round_trip && <Badge variant="secondary" className="gap-1"><RotateCcw className="h-3 w-3" />Round Trip</Badge>}
              {pkg.includes_meals && <Badge variant="secondary" className="gap-1"><Utensils className="h-3 w-3" />Meals</Badge>}
            </div>
          </div>

          <p className="text-sm text-muted-foreground">{pkg.description}</p>

          {/* Hotels */}
          {hotels.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-1"><Hotel className="h-4 w-4" /> Hotels</h4>
              <div className="grid grid-cols-2 gap-2">
                {hotels.map((h: any) => h && (
                  <div key={h.id} className="border rounded-lg p-2 flex gap-2">
                    {h.photo_path && (
                      <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/hotel-photos/${h.photo_path}`}
                        alt={h.name} className="w-16 h-12 rounded object-cover" />
                    )}
                    <div>
                      <div className="text-sm font-medium">{h.name}</div>
                      <div className="text-xs text-muted-foreground">{"⭐".repeat(h.stars)} · ${Number(h.price_per_night).toFixed(0)}/night</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Places */}
          {places.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2 flex items-center gap-1"><Map className="h-4 w-4" /> Places to Visit</h4>
              <div className="grid grid-cols-2 gap-2">
                {places.map((p: any) => p && (
                  <div key={p.id} className="border rounded-lg p-2 flex gap-2">
                    {p.photo_path && (
                      <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/place-photos/${p.photo_path}`}
                        alt={p.name} className="w-16 h-12 rounded object-cover" />
                    )}
                    <div>
                      <div className="text-sm font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transport Options */}
          {transportOptions.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Transport Options</h4>
              {transportOptions.map((t: any) => (
                <div key={t.id} className="border rounded-lg p-2 mb-2">
                  <div className="flex items-center gap-2 mb-1">
                    {t.transport_type === "FLIGHT" ? <Plane className="h-4 w-4" /> : <Bus className="h-4 w-4" />}
                    <span className="font-medium text-sm">{t.transport_type}</span>
                    {t.flights && <span className="text-xs text-muted-foreground">{t.flights.flight_code} · {t.flights.from_city} → {t.flights.to_city}</span>}
                    {t.buses && <span className="text-xs text-muted-foreground">{t.buses.bus_code} · {t.buses.from_city} → {t.buses.to_city}</span>}
                  </div>
                  <div className="flex gap-2">
                    {t.flights?.flight_airlines?.map((fa: any, i: number) => (
                      <div key={i} className="flex items-center gap-1">
                        {fa.airlines?.logo_path && <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/airline-logos/${fa.airlines.logo_path}`} alt="" className="h-4 w-4 rounded-full" />}
                        <span className="text-xs">{fa.airlines?.name}</span>
                      </div>
                    ))}
                    {t.buses?.bus_buslines?.map((bb: any, i: number) => (
                      <div key={i} className="flex items-center gap-1">
                        {bb.buslines?.logo_path && <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/busline-logos/${bb.buslines.logo_path}`} alt="" className="h-4 w-4 rounded-full" />}
                        <span className="text-xs">{bb.buslines?.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Price preview */}
          <div className="bg-muted/50 rounded-lg p-3 text-sm">
            <div className="flex justify-between"><span>Base Package Fee</span><span>${Number(pkg.base_package_fee).toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Hotel/Night</span><span>${Number(pkg.hotel_price_per_night).toFixed(2)}</span></div>
            {pkg.includes_meals && <div className="flex justify-between"><span>Meals/Adult/Day</span><span>${Number(pkg.meals_price_adult_per_day).toFixed(2)}</span></div>}
            <div className="flex justify-between font-medium mt-1"><span>Min Budget</span><span>${Number(pkg.min_budget).toFixed(2)}</span></div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PackageDetailModal;
