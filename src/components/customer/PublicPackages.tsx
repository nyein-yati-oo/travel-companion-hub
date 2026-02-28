import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Users, Lock } from "lucide-react";
import { Link } from "react-router-dom";

const PublicPackages = () => {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPackages = async () => {
      const { data } = await supabase
        .from("packages")
        .select("*, cities!packages_destination_city_id_fkey(name, countries!cities_country_id_fkey(name))");
      if (data) setPackages(data);
      setLoading(false);
    };
    fetchPackages();
  }, []);

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading packages...</div>;
  if (packages.length === 0) return <p className="text-center text-muted-foreground py-8">No packages available yet.</p>;

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {packages.map((pkg) => {
        const city = pkg.cities as any;
        const country = city?.countries as any;
        return (
          <Card key={pkg.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-40 bg-muted flex items-center justify-center">
              {pkg.cover_photo_path ? (
                <img
                  src={`${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/package-covers/${pkg.cover_photo_path}`}
                  alt={pkg.title}
                  className="w-full h-full object-cover"
                />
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
              <Button asChild size="sm" className="w-full gap-2 mt-2">
                <Link to="/login">
                  <Lock className="h-3 w-3" /> Log in to Book
                </Link>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default PublicPackages;
