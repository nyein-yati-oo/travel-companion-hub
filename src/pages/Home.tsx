import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { LogOut, User, Package, Wand2, Crown } from "lucide-react";
import ProfileTab from "@/components/customer/ProfileTab";
import PackagesTab from "@/components/customer/PackagesTab";
import VoyagerClubTab from "@/components/customer/VoyagerClubTab";

const Home = () => {
  const { user, loading, signOut, profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size={40} />
            <div>
              <h1 className="text-lg font-bold text-primary">Tour Agent</h1>
              <p className="text-xs text-muted-foreground">Welcome, {profile?.full_name || "Traveler"}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="gap-2">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="profile" className="gap-2"><User className="h-4 w-4" /> Profile</TabsTrigger>
            <TabsTrigger value="packages" className="gap-2"><Package className="h-4 w-4" /> Packages</TabsTrigger>
            <TabsTrigger value="customize" className="gap-2"><Wand2 className="h-4 w-4" /> Customize</TabsTrigger>
            <TabsTrigger value="voyager" className="gap-2"><Crown className="h-4 w-4" /> Voyager Club</TabsTrigger>
          </TabsList>

          <TabsContent value="profile"><ProfileTab /></TabsContent>
          <TabsContent value="packages"><PackagesTab /></TabsContent>
          <TabsContent value="customize">
            <div className="text-center py-12 text-muted-foreground">Customize feature coming soon...</div>
          </TabsContent>
          <TabsContent value="voyager"><VoyagerClubTab /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Home;
