import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

const BuslinesAdmin = () => {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const fetchData = async () => {
    const { data } = await supabase.from("buslines").select("*").order("name");
    if (data) setItems(data);
  };
  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Name required"); return; }
    let logo_path = "";
    if (logoFile) {
      const path = `${Date.now()}-${logoFile.name}`;
      const { error } = await supabase.storage.from("busline-logos").upload(path, logoFile);
      if (error) { toast.error(error.message); return; }
      logo_path = path;
    }
    if (!editId && !logo_path) { toast.error("Logo required"); return; }

    if (editId) {
      const update: any = { name };
      if (logo_path) update.logo_path = logo_path;
      const { error } = await supabase.from("buslines").update(update).eq("id", editId);
      if (error) { toast.error(error.message); return; }
    } else {
      const { error } = await supabase.from("buslines").insert({ name, logo_path });
      if (error) { toast.error(error.message); return; }
    }
    toast.success(editId ? "Updated" : "Added");
    setOpen(false); setName(""); setEditId(null); setLogoFile(null); fetchData();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("buslines").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); fetchData(); }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Bus Lines</CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button size="sm" onClick={() => { setEditId(null); setName(""); setOpen(true); }} className="gap-1"><Plus className="h-4 w-4" />Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editId ? "Edit" : "Add"} Bus Line</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><Label>Logo {editId ? "" : "*"}</Label><Input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} /></div>
              <Button onClick={handleSave} className="w-full">{editId ? "Update" : "Create"}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Logo</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {items.map((b) => (
              <TableRow key={b.id}>
                <TableCell>{b.name}</TableCell>
                <TableCell>{b.logo_path ? "✓" : "—"}</TableCell>
                <TableCell className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(b.id); setName(b.name); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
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

export default BuslinesAdmin;
