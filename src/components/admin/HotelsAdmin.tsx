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

const HotelsAdmin = () => {
  const [hotels, setHotels] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", city_id: "", stars: "3", price_per_night: "", description: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const fetchData = async () => {
    const [h, c] = await Promise.all([
      supabase.from("hotels").select("*, cities(name, countries(name))").order("name"),
      supabase.from("cities").select("id, name, countries(name)").order("name"),
    ]);
    if (h.data) setHotels(h.data);
    if (c.data) setCities(c.data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!form.name || !form.city_id || !form.price_per_night) { toast.error("Required fields missing"); return; }
    let photo_path = "";
    if (photoFile) {
      const path = `${Date.now()}-${photoFile.name}`;
      const { error: upErr } = await supabase.storage.from("hotel-photos").upload(path, photoFile);
      if (upErr) { toast.error(upErr.message); return; }
      photo_path = path;
    }
    if (!editId && !photo_path) { toast.error("Photo is required"); return; }

    const data: any = { name: form.name, city_id: form.city_id, stars: parseInt(form.stars), price_per_night: parseFloat(form.price_per_night), description: form.description || null };
    if (photo_path) data.photo_path = photo_path;

    if (editId) {
      const { error } = await supabase.from("hotels").update(data).eq("id", editId);
      if (error) { toast.error(error.message); return; }
      toast.success("Updated");
    } else {
      data.photo_path = photo_path;
      const { error } = await supabase.from("hotels").insert(data);
      if (error) { toast.error(error.message); return; }
      toast.success("Added");
    }
    setOpen(false); setEditId(null); setPhotoFile(null);
    setForm({ name: "", city_id: "", stars: "3", price_per_night: "", description: "" });
    fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("hotels").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); fetchData(); }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Hotels</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => { setEditId(null); setForm({ name: "", city_id: "", stars: "3", price_per_night: "", description: "" }); setPhotoFile(null); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Hotel</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>City *</Label>
                <Select value={form.city_id} onValueChange={(v) => setForm(p => ({ ...p, city_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                  <SelectContent>{cities.map((c) => <SelectItem key={c.id} value={c.id}>{c.name} ({(c.countries as any)?.name})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div><Label>Stars (2-5) *</Label>
                <Select value={form.stars} onValueChange={(v) => setForm(p => ({ ...p, stars: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{[2,3,4,5].map(s => <SelectItem key={s} value={String(s)}>{s} Stars</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Price/Night ($) *</Label><Input type="number" value={form.price_per_night} onChange={(e) => setForm(p => ({ ...p, price_per_night: e.target.value }))} /></div>
              <div><Label>Description</Label><Input value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} /></div>
              <div><Label>Photo {editId ? "" : "*"}</Label><Input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>City</TableHead><TableHead>Stars</TableHead><TableHead>$/Night</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {hotels.map((h) => (
              <TableRow key={h.id}>
                <TableCell>{h.name}</TableCell>
                <TableCell>{(h.cities as any)?.name}</TableCell>
                <TableCell>{"⭐".repeat(h.stars)}</TableCell>
                <TableCell>${Number(h.price_per_night).toFixed(0)}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(h.id); setForm({ name: h.name, city_id: h.city_id, stars: String(h.stars), price_per_night: String(h.price_per_night), description: h.description || "" }); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(h.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default HotelsAdmin;
