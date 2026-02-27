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

const PlacesAdmin = () => {
  const [places, setPlaces] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", city_id: "", description: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const fetchData = async () => {
    const [p, c] = await Promise.all([
      supabase.from("places").select("*, cities(name, countries(name))").order("name"),
      supabase.from("cities").select("id, name, countries(name)").order("name"),
    ]);
    if (p.data) setPlaces(p.data);
    if (c.data) setCities(c.data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!form.name || !form.city_id) { toast.error("Required fields missing"); return; }
    let photo_path = "";
    if (photoFile) {
      const path = `${Date.now()}-${photoFile.name}`;
      const { error } = await supabase.storage.from("place-photos").upload(path, photoFile);
      if (error) { toast.error(error.message); return; }
      photo_path = path;
    }
    if (!editId && !photo_path) { toast.error("Photo required"); return; }

    const data: any = { name: form.name, city_id: form.city_id, description: form.description || null };
    if (photo_path) data.photo_path = photo_path;

    if (editId) {
      const { error } = await supabase.from("places").update(data).eq("id", editId);
      if (error) { toast.error(error.message); return; }
    } else {
      data.photo_path = photo_path;
      const { error } = await supabase.from("places").insert(data);
      if (error) { toast.error(error.message); return; }
    }
    toast.success(editId ? "Updated" : "Added");
    setOpen(false); setEditId(null); setPhotoFile(null); setForm({ name: "", city_id: "", description: "" }); fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("places").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); fetchData(); }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Places to Visit</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => { setEditId(null); setForm({ name: "", city_id: "", description: "" }); setPhotoFile(null); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Place</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>City *</Label>
                <Select value={form.city_id} onValueChange={(v) => setForm(p => ({ ...p, city_id: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{cities.map(c => <SelectItem key={c.id} value={c.id}>{c.name} ({(c.countries as any)?.name})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} /></div>
              <div><Label>Description</Label><Input value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} /></div>
              <div><Label>Photo {editId ? "" : "*"}</Label><Input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>City</TableHead><TableHead>Photo</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {places.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{p.name}</TableCell>
                <TableCell>{(p.cities as any)?.name}</TableCell>
                <TableCell>{p.photo_path ? "✓" : "—"}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(p.id); setForm({ name: p.name, city_id: p.city_id, description: p.description || "" }); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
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

export default PlacesAdmin;
