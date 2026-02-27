import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PackagesAdmin = () => {
  return (
    <Card>
      <CardHeader><CardTitle>Packages Management</CardTitle></CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Package CRUD coming in next phase. Use Countries, Cities, Hotels, Places, Flights, and Buses tabs first to set up base data.</p>
      </CardContent>
    </Card>
  );
};

export default PackagesAdmin;
