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

const BusesAdmin = () => {
  const [buses, setBuses] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [form, setForm] = useState({
    country_id: "", city_id: "", bus_code: "", from_city: "Yangon", to_city: "",
    depart_time: "", arrive_time: "", price_per_adult: "", price_per_child: "", seats_available: "",
  });
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const fetchData = async () => {
    const [b, co, ci] = await Promise.all([
      supabase.from("buses").select("*, countries(name), cities(name)").order("bus_code"),
      supabase.from("countries").select("id, name").order("name"),
      supabase.from("cities").select("id, name, country_id").order("name"),
    ]);
    if (b.data) setBuses(b.data);
    if (co.data) setCountries(co.data);
    if (ci.data) setCities(ci.data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!form.country_id || !form.city_id || !form.bus_code || !form.to_city || !form.depart_time || !form.arrive_time || !form.price_per_adult || !form.price_per_child || !form.seats_available) {
      toast.error("All fields required"); return;
    }
    const data: any = {
      country_id: form.country_id, city_id: form.city_id, bus_code: form.bus_code,
      from_city: form.from_city, to_city: form.to_city, depart_time: form.depart_time, arrive_time: form.arrive_time,
      price_per_adult: parseFloat(form.price_per_adult), price_per_child: parseFloat(form.price_per_child),
      seats_available: parseInt(form.seats_available),
    };
    if (editId) {
      const { error } = await supabase.from("buses").update(data).eq("id", editId);
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("buses").insert(data);
      if (error) { toast.error(error.message); return; }
    }
    toast.success(editId ? "Updated" : "Added");
    setOpen(false); setEditId(null); fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("buses").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); fetchData(); }
  };

  const resetForm = () => setForm({ country_id: "", city_id: "", bus_code: "", from_city: "Yangon", to_city: "", depart_time: "", arrive_time: "", price_per_adult: "", price_per_child: "", seats_available: "" });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Buses</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => { setEditId(null); resetForm(); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Bus</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Bus Code *</Label><Input value={form.bus_code} onChange={(e) => setForm(p => ({ ...p, bus_code: e.target.value }))} /></div>
              <div><Label>Country *</Label>
                <Select value={form.country_id} onValueChange={(v) => setForm(p => ({ ...p, country_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{countries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>City *</Label>
                <Select value={form.city_id} onValueChange={(v) => setForm(p => ({ ...p, city_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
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
          <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Route</TableHead><TableHead>Seats</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {buses.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-mono text-xs">{b.bus_code}</TableCell>
                <TableCell>{b.from_city} → {b.to_city}</TableCell>
                <TableCell>{b.seats_available}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(b.id); setForm({ country_id: b.country_id, city_id: b.city_id, bus_code: b.bus_code, from_city: b.from_city, to_city: b.to_city, depart_time: b.depart_time?.slice(0,16) || "", arrive_time: b.arrive_time?.slice(0,16) || "", price_per_adult: String(b.price_per_adult), price_per_child: String(b.price_per_child), seats_available: String(b.seats_available) }); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(b.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default BusesAdmin;
