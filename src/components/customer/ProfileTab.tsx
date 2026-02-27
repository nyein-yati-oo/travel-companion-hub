import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const ProfileTab = () => {
  const { user, profile } = useAuth();
  const [fullName, setFullName] = useState("");
  const [saving, setSaving] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [cancelRequests, setCancelRequests] = useState<any[]>([]);
  const [cancelBookingId, setCancelBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);

  useEffect(() => {
    if (profile) setFullName(profile.full_name);
  }, [profile]);

  const fetchBookings = async () => {
    if (!user) return;
    const [bRes, crRes] = await Promise.all([
      supabase.from("bookings").select("*, cities!bookings_destination_city_id_fkey(name)").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("cancellation_requests").select("*").eq("user_id", user.id),
    ]);
    if (bRes.data) setBookings(bRes.data);
    if (crRes.data) setCancelRequests(crRes.data);
  };

  useEffect(() => { fetchBookings(); }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id);
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success("Profile updated!");
  };

  const handleCancelRequest = async () => {
    if (!user || !cancelBookingId || !cancelReason.trim()) { toast.error("Reason is required"); return; }

    const booking = bookings.find(b => b.id === cancelBookingId);
    if (!booking) return;

    const hoursSince = (Date.now() - new Date(booking.created_at).getTime()) / (1000 * 60 * 60);
    const fee = hoursSince <= 24 ? 0 : Math.max(Number(booking.final_total) * 0.05, 25);

    const { error } = await supabase.from("cancellation_requests").insert({
      booking_id: cancelBookingId,
      user_id: user.id,
      reason: cancelReason,
      fee_amount: fee,
    });

    if (error) { toast.error(error.message); return; }
    toast.success(fee === 0 ? "Free cancellation request submitted!" : `Cancellation request submitted (estimated fee: $${fee.toFixed(2)})`);
    setCancelOpen(false);
    setCancelReason("");
    setCancelBookingId(null);
    fetchBookings();
  };

  const getCancelStatus = (bookingId: string) => {
    return cancelRequests.find(cr => cr.booking_id === bookingId);
  };

  const statusColor = (s: string) => {
    if (s === "PAID") return "default";
    if (s === "CONFIRMED") return "secondary";
    if (s === "CANCELED") return "destructive";
    return "outline";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>My Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Email</Label><Input value={profile?.email || ""} disabled /></div>
          <div><Label>Full Name</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
          <Button onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Booking History</CardTitle></CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-muted-foreground text-sm">No bookings yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => {
                  const cr = getCancelStatus(b.id);
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs">{b.booking_code}</TableCell>
                      <TableCell>{(b.cities as any)?.name || "N/A"}</TableCell>
                      <TableCell className="text-xs">{b.start_date} — {b.end_date}</TableCell>
                      <TableCell>${Number(b.final_total).toFixed(2)}</TableCell>
                      <TableCell><Badge variant={statusColor(b.status) as any}>{b.status}</Badge></TableCell>
                      <TableCell>
                        {b.status === "CANCELED" ? (
                          <span className="text-xs text-muted-foreground">Canceled</span>
                        ) : cr ? (
                          <Badge variant={cr.status === "PENDING" ? "secondary" : cr.status === "APPROVED" ? "default" : "destructive"} className="text-xs">
                            {cr.status}
                          </Badge>
                        ) : (
                          <Dialog open={cancelOpen && cancelBookingId === b.id} onOpenChange={(open) => { setCancelOpen(open); if (!open) setCancelBookingId(null); }}>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" className="text-xs" onClick={() => { setCancelBookingId(b.id); setCancelOpen(true); }}>
                                Request Cancel
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader><DialogTitle>Request Cancellation</DialogTitle></DialogHeader>
                              <div className="space-y-4">
                                <p className="text-sm text-muted-foreground">
                                  Booking: <span className="font-mono">{b.booking_code}</span>
                                </p>
                                {(() => {
                                  const hrs = (Date.now() - new Date(b.created_at).getTime()) / (1000*60*60);
                                  const fee = hrs <= 24 ? 0 : Math.max(Number(b.final_total)*0.05, 25);
                                  return fee === 0 ? (
                                    <p className="text-sm text-green-600">Free cancellation (within 24 hours)</p>
                                  ) : (
                                    <p className="text-sm text-orange-600">Estimated cancellation fee: ${fee.toFixed(2)}</p>
                                  );
                                })()}
                                <div>
                                  <Label>Reason *</Label>
                                  <Textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Please provide a reason..." />
                                </div>
                                <Button onClick={handleCancelRequest} className="w-full">Submit Request</Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileTab;
