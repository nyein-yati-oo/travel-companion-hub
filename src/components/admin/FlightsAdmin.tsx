import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

const FlightsAdmin = () => {
  const [flights, setFlights] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [form, setForm] = useState({
    country_id: "", city_id: "", flight_code: "", from_city: "Yangon", to_city: "",
    depart_time: "", arrive_time: "", price_per_adult: "", price_per_child: "", seats_available: "", type: "COUNTRY_FLIGHT" as const,
  });
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const fetchData = async () => {
    const [f, co, ci] = await Promise.all([
      supabase.from("flights").select("*, countries(name), cities(name)").order("flight_code"),
      supabase.from("countries").select("id, name").order("name"),
      supabase.from("cities").select("id, name, country_id").order("name"),
    ]);
    if (f.data) setFlights(f.data);
    if (co.data) setCountries(co.data);
    if (ci.data) setCities(ci.data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!form.country_id || !form.flight_code || !form.to_city || !form.depart_time || !form.arrive_time || !form.price_per_adult || !form.price_per_child || !form.seats_available) {
      toast.error("All fields required"); return;
    }
    const data: any = {
      country_id: form.country_id, city_id: form.city_id || null, flight_code: form.flight_code,
      from_city: form.from_city, to_city: form.to_city, depart_time: form.depart_time, arrive_time: form.arrive_time,
      price_per_adult: parseFloat(form.price_per_adult), price_per_child: parseFloat(form.price_per_child),
      seats_available: parseInt(form.seats_available), type: form.type,
    };
    if (editId) {
      const { error } = await supabase.from("flights").update(data).eq("id", editId);
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("flights").insert(data);
      if (error) { toast.error(error.message); return; }
    }
    toast.success(editId ? "Updated" : "Added");
    setOpen(false); setEditId(null); fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("flights").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); fetchData(); }
  };

  const resetForm = () => setForm({ country_id: "", city_id: "", flight_code: "", from_city: "Yangon", to_city: "", depart_time: "", arrive_time: "", price_per_adult: "", price_per_child: "", seats_available: "", type: "COUNTRY_FLIGHT" });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Flights</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => { setEditId(null); resetForm(); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Flight</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Flight Code *</Label><Input value={form.flight_code} onChange={(e) => setForm(p => ({ ...p, flight_code: e.target.value }))} /></div>
              <div><Label>Type *</Label>
                <Select value={form.type} onValueChange={(v: any) => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="COUNTRY_FLIGHT">Country Flight</SelectItem><SelectItem value="CITY_FLIGHT">City Flight</SelectItem></SelectContent>
                </Select>
              </div>
              <div><Label>Country *</Label>
                <Select value={form.country_id} onValueChange={(v) => setForm(p => ({ ...p, country_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{countries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>City</Label>
                <Select value={form.city_id} onValueChange={(v) => setForm(p => ({ ...p, city_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Optional" /></SelectTrigger>
                  <SelectContent>{cities.filter(c => c.country_id === form.country_id).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>From *</Label><Input value={form.from_city} onChange={(e) => setForm(p => ({ ...p, from_city: e.target.value }))} /></div>
                <div><Label>To *</Label><Input value={form.to_city} onChange={(e) => setForm(p => ({ ...p, to_city: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Depart *</Label><Input type="datetime-local" value={form.depart_time} onChange={(e) => setForm(p => ({ ...p, depart_time: e.target.value }))} /></div>
                <div><Label>Arrive *</Label><Input type="datetime-local" value={form.arrive_time} onChange={(e) => setForm(p => ({ ...p, arrive_time: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><Label>$/Adult *</Label><Input type="number" value={form.price_per_adult} onChange={(e) => setForm(p => ({ ...p, price_per_adult: e.target.value }))} /></div>
                <div><Label>$/Child *</Label><Input type="number" value={form.price_per_child} onChange={(e) => setForm(p => ({ ...p, price_per_child: e.target.value }))} /></div>
                <div><Label>Seats *</Label><Input type="number" value={form.seats_available} onChange={(e) => setForm(p => ({ ...p, seats_available: e.target.value }))} /></div>
              </div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Route</TableHead><TableHead>Type</TableHead><TableHead>Seats</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {flights.map((f) => (
              <TableRow key={f.id}>
                <TableCell className="font-mono text-xs">{f.flight_code}</TableCell>
                <TableCell>{f.from_city} → {f.to_city}</TableCell>
                <TableCell className="text-xs">{f.type}</TableCell>
                <TableCell>{f.seats_available}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(f.id); setForm({ country_id: f.country_id, city_id: f.city_id || "", flight_code: f.flight_code, from_city: f.from_city, to_city: f.to_city, depart_time: f.depart_time?.slice(0,16) || "", arrive_time: f.arrive_time?.slice(0,16) || "", price_per_adult: String(f.price_per_adult), price_per_child: String(f.price_per_child), seats_available: String(f.seats_available), type: f.type }); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(f.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default FlightsAdmin;
