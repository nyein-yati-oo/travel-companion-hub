import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

const CancellationsAdmin = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);

  const fetchData = async () => {
    const { data } = await supabase
      .from("cancellation_requests")
      .select("*, bookings(booking_code, final_total, created_at), profiles!cancellation_requests_user_id_fkey(full_name)")
      .order("requested_at", { ascending: false });
    if (data) setRequests(data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleDecision = async (id: string, decision: "APPROVED" | "REJECTED", bookingId: string, finalTotal: number, bookingCreatedAt: string) => {
    let fee = 0;
    if (decision === "APPROVED") {
      const hoursSinceBooking = (Date.now() - new Date(bookingCreatedAt).getTime()) / (1000 * 60 * 60);
      if (hoursSinceBooking > 24) {
        fee = Math.max(finalTotal * 0.05, 25);
      }
    }

    const { error } = await supabase.from("cancellation_requests").update({
      status: decision,
      fee_amount: fee,
      decided_at: new Date().toISOString(),
      decided_by: user?.id,
    }).eq("id", id);

    if (error) { toast.error(error.message); return; }

    if (decision === "APPROVED") {
      await supabase.from("bookings").update({ status: "CANCELED" as any }).eq("id", bookingId);
    }

    toast.success(`Request ${decision.toLowerCase()}`);
    fetchData();
  };

  const statusColor = (s: string) => s === "PENDING" ? "secondary" : s === "APPROVED" ? "default" : "destructive";

  return (
    <Card>
      <CardHeader><CardTitle>Cancellation Requests</CardTitle></CardHeader>
      <CardContent>
        {requests.length === 0 ? (
          <p className="text-muted-foreground text-sm">No requests.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Booking</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{(r.profiles as any)?.full_name}</TableCell>
                  <TableCell className="font-mono text-xs">{(r.bookings as any)?.booking_code}</TableCell>
                  <TableCell className="max-w-48 truncate text-xs">{r.reason}</TableCell>
                  <TableCell>${Number(r.fee_amount).toFixed(2)}</TableCell>
                  <TableCell><Badge variant={statusColor(r.status) as any}>{r.status}</Badge></TableCell>
                  <TableCell>
                    {r.status === "PENDING" && (
                      <div className="flex gap-1">
                        <Button size="sm" variant="default" onClick={() => handleDecision(r.id, "APPROVED", r.booking_id, (r.bookings as any)?.final_total || 0, (r.bookings as any)?.created_at)}>
                          Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDecision(r.id, "REJECTED", r.booking_id, 0, "")}>
                          Reject
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default CancellationsAdmin;
