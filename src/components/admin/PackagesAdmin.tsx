import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

const PackagesAdmin = () => {
  const [packages, setPackages] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    title: "", package_type: "GROUP", destination_city_id: "", duration_days: "5",
    includes_hotel: true, includes_transportation: true, includes_round_trip: false, includes_meals: false,
    hotel_price_per_night: "0", meals_price_adult_per_day: "0", meals_price_child_per_day: "0",
    transportation_base: "0", min_budget: "0", base_package_fee: "0",
    recommended_adults: "2", recommended_children: "0", description: "",
  });

  const fetchData = async () => {
    const [p, c] = await Promise.all([
      supabase.from("packages").select("*, cities!packages_destination_city_id_fkey(name, countries(name))").order("title"),
      supabase.from("cities").select("id, name, countries(name)").order("name"),
    ]);
    if (p.data) setPackages(p.data);
    if (c.data) setCities(c.data);
  };
  useEffect(() => { fetchData(); }, []);

  const resetForm = () => setForm({
    title: "", package_type: "GROUP", destination_city_id: "", duration_days: "5",
    includes_hotel: true, includes_transportation: true, includes_round_trip: false, includes_meals: false,
    hotel_price_per_night: "0", meals_price_adult_per_day: "0", meals_price_child_per_day: "0",
    transportation_base: "0", min_budget: "0", base_package_fee: "0",
    recommended_adults: "2", recommended_children: "0", description: "",
  });

  const handleSave = async () => {
    if (!form.title || !form.destination_city_id) { toast.error("Title and city required"); return; }
    let cover_photo_path = "";
    if (photoFile) {
      const path = `${Date.now()}-${photoFile.name}`;
      const { error } = await supabase.storage.from("package-covers").upload(path, photoFile);
      if (error) { toast.error(error.message); return; }
      cover_photo_path = path;
    }
    if (!editId && !cover_photo_path) { toast.error("Cover photo required"); return; }

    const data: any = {
      title: form.title, package_type: form.package_type as any,
      destination_city_id: form.destination_city_id, duration_days: parseInt(form.duration_days),
      includes_hotel: form.includes_hotel, includes_transportation: form.includes_transportation,
      includes_round_trip: form.includes_round_trip, includes_meals: form.includes_meals,
      hotel_price_per_night: parseFloat(form.hotel_price_per_night),
      meals_price_adult_per_day: parseFloat(form.meals_price_adult_per_day),
      meals_price_child_per_day: parseFloat(form.meals_price_child_per_day),
      transportation_base: parseFloat(form.transportation_base),
      min_budget: parseFloat(form.min_budget), base_package_fee: parseFloat(form.base_package_fee),
      recommended_adults: parseInt(form.recommended_adults), recommended_children: parseInt(form.recommended_children),
      description: form.description,
    };
    if (cover_photo_path) data.cover_photo_path = cover_photo_path;

    if (editId) {
      const { error } = await supabase.from("packages").update(data).eq("id", editId);
      if (error) { toast.error(error.message); return; }
    } else {
      data.cover_photo_path = cover_photo_path;
      const { error } = await supabase.from("packages").insert(data);
      if (error) { toast.error(error.message); return; }
    }
    toast.success(editId ? "Updated" : "Created");
    setOpen(false); setEditId(null); setPhotoFile(null); resetForm(); fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("packages").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); fetchData(); }
  };

  const setF = (key: string, value: any) => setForm(p => ({ ...p, [key]: value }));

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Packages</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={() => { setEditId(null); resetForm(); setPhotoFile(null); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85vh] overflow-y-auto max-w-lg">
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Package</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Title *</Label><Input value={form.title} onChange={e => setF("title", e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Type *</Label>
                  <Select value={form.package_type} onValueChange={v => setF("package_type", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="GROUP">Group</SelectItem><SelectItem value="INDIVIDUAL">Individual</SelectItem><SelectItem value="FAMILY">Family</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Duration (days) *</Label><Input type="number" value={form.duration_days} onChange={e => setF("duration_days", e.target.value)} /></div>
              </div>
              <div><Label>Destination City *</Label>
                <Select value={form.destination_city_id} onValueChange={v => setF("destination_city_id", v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{cities.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({(c.countries as any)?.name})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2"><Switch checked={form.includes_hotel} onCheckedChange={v => setF("includes_hotel", v)} /><Label>Hotel</Label></div>
                <div className="flex items-center gap-2"><Switch checked={form.includes_transportation} onCheckedChange={v => setF("includes_transportation", v)} /><Label>Transport</Label></div>
                <div className="flex items-center gap-2"><Switch checked={form.includes_round_trip} onCheckedChange={v => setF("includes_round_trip", v)} /><Label>Round Trip</Label></div>
                <div className="flex items-center gap-2"><Switch checked={form.includes_meals} onCheckedChange={v => setF("includes_meals", v)} /><Label>Meals</Label></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Hotel $/Night</Label><Input type="number" value={form.hotel_price_per_night} onChange={e => setF("hotel_price_per_night", e.target.value)} /></div>
                <div><Label>Base Fee ($)</Label><Input type="number" value={form.base_package_fee} onChange={e => setF("base_package_fee", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Meals $/Adult/Day</Label><Input type="number" value={form.meals_price_adult_per_day} onChange={e => setF("meals_price_adult_per_day", e.target.value)} /></div>
                <div><Label>Meals $/Child/Day</Label><Input type="number" value={form.meals_price_child_per_day} onChange={e => setF("meals_price_child_per_day", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div><Label>Transport Base</Label><Input type="number" value={form.transportation_base} onChange={e => setF("transportation_base", e.target.value)} /></div>
                <div><Label>Min Budget</Label><Input type="number" value={form.min_budget} onChange={e => setF("min_budget", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Rec. Adults</Label><Input type="number" value={form.recommended_adults} onChange={e => setF("recommended_adults", e.target.value)} /></div>
                <div><Label>Rec. Children</Label><Input type="number" value={form.recommended_children} onChange={e => setF("recommended_children", e.target.value)} /></div>
              </div>
              <div><Label>Description</Label><Input value={form.description} onChange={e => setF("description", e.target.value)} /></div>
              <div><Label>Cover Photo {editId ? "" : "*"}</Label><Input type="file" accept="image/*" onChange={e => setPhotoFile(e.target.files?.[0] || null)} /></div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Type</TableHead><TableHead>City</TableHead><TableHead>Days</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {packages.map(p => (
              <TableRow key={p.id}>
                <TableCell>{p.title}</TableCell>
                <TableCell>{p.package_type}</TableCell>
                <TableCell>{(p.cities as any)?.name}</TableCell>
                <TableCell>{p.duration_days}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => {
                    setEditId(p.id);
                    setForm({
                      title: p.title, package_type: p.package_type, destination_city_id: p.destination_city_id,
                      duration_days: String(p.duration_days), includes_hotel: p.includes_hotel,
                      includes_transportation: p.includes_transportation, includes_round_trip: p.includes_round_trip,
                      includes_meals: p.includes_meals, hotel_price_per_night: String(p.hotel_price_per_night),
                      meals_price_adult_per_day: String(p.meals_price_adult_per_day),
                      meals_price_child_per_day: String(p.meals_price_child_per_day),
                      transportation_base: String(p.transportation_base), min_budget: String(p.min_budget),
                      base_package_fee: String(p.base_package_fee), recommended_adults: String(p.recommended_adults),
                      recommended_children: String(p.recommended_children), description: p.description || "",
                    });
                    setOpen(true);
                  }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default PackagesAdmin;
