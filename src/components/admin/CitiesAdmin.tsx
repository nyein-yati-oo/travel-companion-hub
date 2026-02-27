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

const CitiesAdmin = () => {
  const [cities, setCities] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [countryId, setCountryId] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const fetchData = async () => {
    const [c, co] = await Promise.all([
      supabase.from("cities").select("*, countries(name)").order("name"),
      supabase.from("countries").select("id, name").order("name"),
    ]);
    if (c.data) setCities(c.data);
    if (co.data) setCountries(co.data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!name.trim() || !countryId) { toast.error("All fields required"); return; }
    let photo_path: string | undefined;
    if (photoFile) {
      const path = `${Date.now()}-${photoFile.name}`;
      const { error: upErr } = await supabase.storage.from("city-photos").upload(path, photoFile);
      if (upErr) { toast.error(upErr.message); return; }
      photo_path = path;
    }
    if (editId) {
      const update: any = { name, country_id: countryId };
      if (photo_path) update.photo_path = photo_path;
      const { error } = await supabase.from("cities").update(update).eq("id", editId);
      if (error) { toast.error(error.message); return; }
      toast.success("Updated");
    } else {
      const { error } = await supabase.from("cities").insert({ name, country_id: countryId, photo_path: photo_path || null });
      if (error) { toast.error(error.message); return; }
      toast.success("Added");
    }
    setOpen(false); setName(""); setCountryId(""); setEditId(null); setPhotoFile(null); fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("cities").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); fetchData(); }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Cities</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => { setEditId(null); setName(""); setCountryId(""); setPhotoFile(null); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} City</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Country *</Label>
                <Select value={countryId} onValueChange={setCountryId}>
                  <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
                  <SelectContent>{countries.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><Label>Photo</Label><Input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Country</TableHead><TableHead>Photo</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {cities.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.name}</TableCell>
                <TableCell>{(c.countries as any)?.name}</TableCell>
                <TableCell>{c.photo_path ? "✓" : "—"}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(c.id); setName(c.name); setCountryId(c.country_id); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default CitiesAdmin;
