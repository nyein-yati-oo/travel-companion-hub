import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const CustomersAdmin = () => {
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data: profiles } = await supabase.from("profiles").select("id, full_name, email, created_at");
      if (!profiles) return;
      
      const userIds = profiles.map(p => p.id);
      const { data: memberships } = await supabase.from("membership").select("user_id, points, tier").in("user_id", userIds);
      
      const merged = profiles.map(p => ({
        ...p,
        ...(memberships?.find(m => m.user_id === p.id) || { points: 0, tier: "BRONZE" }),
      }));
      setCustomers(merged);
    };
    fetch();
  }, []);

  return (
    <Card>
      <CardHeader><CardTitle>Customers</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead>Points</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.full_name}</TableCell>
                <TableCell>{c.email}</TableCell>
                <TableCell><Badge variant="secondary">{c.tier}</Badge></TableCell>
                <TableCell>{c.points?.toLocaleString()}</TableCell>
                <TableCell className="text-xs">{new Date(c.created_at).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default CustomersAdmin;
