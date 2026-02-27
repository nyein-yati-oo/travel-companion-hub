import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Upload } from "lucide-react";

const CountriesAdmin = () => {
  const [countries, setCountries] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const fetch = async () => {
    const { data } = await supabase.from("countries").select("*").order("name");
    if (data) setCountries(data);
  };
  useEffect(() => { fetch(); }, []);

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Name is required"); return; }
    
    let photo_path: string | undefined;
    if (photoFile) {
      const path = `${Date.now()}-${photoFile.name}`;
      const { error: upErr } = await supabase.storage.from("country-photos").upload(path, photoFile);
      if (upErr) { toast.error(upErr.message); return; }
      photo_path = path;
    }

    if (editId) {
      const update: any = { name };
      if (photo_path) update.photo_path = photo_path;
      const { error } = await supabase.from("countries").update(update).eq("id", editId);
      if (error) { toast.error(error.message); return; }
      toast.success("Country updated");
    } else {
      const { error } = await supabase.from("countries").insert({ name, photo_path: photo_path || null });
      if (error) { toast.error(error.message); return; }
      toast.success("Country added");
    }
    setOpen(false); setName(""); setEditId(null); setPhotoFile(null); fetch();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("countries").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Deleted"); fetch(); }
  };

  const openEdit = (c: any) => { setEditId(c.id); setName(c.name); setOpen(true); };
  const openNew = () => { setEditId(null); setName(""); setPhotoFile(null); setOpen(true); };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Countries</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={openNew} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Country</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><Label>Photo</Label><Input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} /></div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Photo</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {countries.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.name}</TableCell>
                <TableCell>{c.photo_path ? "✓" : "—"}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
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

export default CountriesAdmin;
