import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Clock, Users } from "lucide-react";
import PackageDetailModal from "./PackageDetailModal";
import BookingFlow from "./BookingFlow";

const PackagesTab = () => {
  const [packages, setPackages] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [filterCountry, setFilterCountry] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [loading, setLoading] = useState(true);
  const [detailPkg, setDetailPkg] = useState<any>(null);
  const [bookingPkg, setBookingPkg] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      const [pkgRes, countryRes] = await Promise.all([
        supabase.from("packages").select("*, cities!packages_destination_city_id_fkey(name, country_id, countries!cities_country_id_fkey(name, photo_path))"),
        supabase.from("countries").select("id, name"),
      ]);
      if (pkgRes.data) setPackages(pkgRes.data);
      if (countryRes.data) setCountries(countryRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filtered = packages.filter((p) => {
    const city = p.cities as any;
    const country = city?.countries as any;
    if (filterCountry !== "all" && country?.name !== filterCountry) return false;
    if (filterType !== "all" && p.package_type !== filterType) return false;
    return true;
  });

  if (bookingPkg) {
    return (
      <div className="max-w-2xl mx-auto">
        <BookingFlow
          packageData={bookingPkg}
          onClose={() => setBookingPkg(null)}
          onSuccess={() => setBookingPkg(null)}
        />
      </div>
    );
  }

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading packages...</div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-4 flex-wrap">
        <Select value={filterCountry} onValueChange={setFilterCountry}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All Countries" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            {countries.map((c) => (<SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>))}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="GROUP">Group</SelectItem>
            <SelectItem value="INDIVIDUAL">Individual</SelectItem>
            <SelectItem value="FAMILY">Family</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No packages found.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => {
            const city = pkg.cities as any;
            const country = city?.countries as any;
            return (
              <Card key={pkg.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <div className="h-40 bg-muted flex items-center justify-center">
                  {pkg.cover_photo_path ? (
                    <img src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/package-covers/${pkg.cover_photo_path}`} alt={pkg.title} className="w-full h-full object-cover" />
                  ) : (
                    <MapPin className="h-12 w-12 text-muted-foreground" />
                  )}
                </div>
                <CardContent className="p-4 space-y-2">
                  <h3 className="font-semibold text-foreground">{pkg.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {city?.name}, {country?.name}
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="secondary">{pkg.package_type}</Badge>
                    <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" />{pkg.duration_days} days</Badge>
                    <Badge variant="outline" className="gap-1"><Users className="h-3 w-3" />{pkg.recommended_adults}A</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">{pkg.description}</p>
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => setDetailPkg(pkg)}>View Details</Button>
                    <Button size="sm" className="flex-1" onClick={() => setBookingPkg(pkg)}>Book Now</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <PackageDetailModal pkg={detailPkg} open={!!detailPkg} onClose={() => setDetailPkg(null)} />
    </div>
  );
};

export default PackagesTab;
