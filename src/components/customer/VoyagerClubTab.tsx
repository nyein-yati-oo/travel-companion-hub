import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Crown, Star, Trophy, Info } from "lucide-react";

const tierConfig = {
  BRONZE: { icon: Star, color: "text-amber-700", bg: "bg-amber-50", range: "0 – 2,500" },
  SILVER: { icon: Trophy, color: "text-gray-500", bg: "bg-gray-50", range: "2,501 – 10,000" },
  GOLD: { icon: Crown, color: "text-yellow-500", bg: "bg-yellow-50", range: "10,001+" },
};

const VoyagerClubTab = () => {
  const { user } = useAuth();
  const [membership, setMembership] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("membership").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setMembership(data);
    });
  }, [user]);

  if (!membership) return <div className="text-center py-8 text-muted-foreground">Loading...</div>;

  const tier = membership.tier as keyof typeof tierConfig;
  const config = tierConfig[tier];
  const TierIcon = config.icon;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Card className={`${config.bg} border-2`}>
        <CardHeader className="text-center">
          <TierIcon className={`h-16 w-16 mx-auto mb-2 ${config.color}`} />
          <CardTitle className="text-2xl">{tier} Member</CardTitle>
          <CardDescription>Voyager Club</CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div>
            <p className="text-3xl font-bold text-foreground">{membership.points.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground">Total Points</p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Info className="h-4 w-4" /> Details
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Voyager Club Tiers & Offers</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Tier Levels</h4>
                  {Object.entries(tierConfig).map(([name, cfg]) => (
                    <div key={name} className="flex items-center gap-3 py-1">
                      <cfg.icon className={`h-5 w-5 ${cfg.color}`} />
                      <span className="font-medium">{name}</span>
                      <span className="text-sm text-muted-foreground">({cfg.range} pts)</span>
                    </div>
                  ))}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Point Multipliers</h4>
                  <p className="text-sm text-muted-foreground">Bronze: 1x · Silver: 2x · Gold: 3x</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Redeemable Offers</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>PTS500 — 500 points → $50 off</li>
                    <li>PTS1000 — 1,000 points → 5% off</li>
                    <li>PTS2000 — 2,000 points → 10% off</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Gold Perk</h4>
                  <p className="text-sm text-muted-foreground">Gold members get automatic 5% discount on all bookings.</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};

export default VoyagerClubTab;
