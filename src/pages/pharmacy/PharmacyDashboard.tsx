import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useHospital } from '@/contexts/HospitalContext';
import { Package, AlertTriangle, CheckCircle, Search, Plus, Edit, TrendingUp, Pill, Trash2, X, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Medicine } from '@/data/mockData';

const PharmacyDashboard: React.FC = () => {
  const { medicines } = useHospital();
  const inStock = medicines.filter(m => m.status === 'in-stock').length;
  const outOfStock = medicines.filter(m => m.status === 'out-of-stock').length;
  const restocking = medicines.filter(m => m.status === 'restocking').length;
  const highDemand = medicines.filter(m => m.demand > 75).length;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Pharmacy Dashboard</h1>
      <p className="text-sm text-muted-foreground mb-6">Inventory overview</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 animate-slide-up">
        <StatCard icon={CheckCircle} label="In Stock" value={inStock} />
        <StatCard icon={AlertTriangle} label="Out of Stock" value={outOfStock} />
        <StatCard icon={Package} label="Restocking" value={restocking} />
        <StatCard icon={TrendingUp} label="High Demand" value={highDemand} />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">High Demand Medicines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {medicines.filter(m => m.demand > 70).sort((a, b) => b.demand - a.demand).map(med => (
              <div key={med.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                <div className="flex items-center gap-3">
                  <Pill className="w-4 h-4 text-primary" />
                  <div>
                    <div className="font-medium text-sm">{med.name}</div>
                    <div className="text-xs text-muted-foreground">{med.category} · Stock: {med.stock}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-xs text-muted-foreground">Demand: {med.demand}%</div>
                  <Badge variant={med.status === 'in-stock' ? 'default' : med.status === 'restocking' ? 'secondary' : 'destructive'}>
                    {med.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ElementType; label: string; value: number }> = ({ icon: Icon, label, value }) => (
  <Card className="hover:shadow-md transition-shadow">
    <CardContent className="p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </CardContent>
  </Card>
);

export default PharmacyDashboard;

// ========== INVENTORY PAGE ==========
export const PharmacyInventory: React.FC = () => {
  const { toast } = useToast();
  const { medicines, addMedicine, updateMedicine, removeMedicine } = useHospital();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Add form state
  const [form, setForm] = useState({ name: '', category: '', stock: '', price: '', prescriptionRequired: false, status: 'in-stock' as Medicine['status'], demand: '' });

  const resetForm = () => setForm({ name: '', category: '', stock: '', price: '', prescriptionRequired: false, status: 'in-stock', demand: '' });

  const handleAdd = () => {
    if (!form.name || !form.category) {
      toast({ title: 'Please fill in name and category', variant: 'destructive' });
      return;
    }
    const stock = parseInt(form.stock) || 0;
    const status: Medicine['status'] = stock === 0 ? 'out-of-stock' : stock < 20 ? 'restocking' : 'in-stock';
    addMedicine({
      id: `med-${Date.now()}`,
      name: form.name,
      category: form.category,
      stock,
      price: parseFloat(form.price) || 0,
      prescriptionRequired: form.prescriptionRequired,
      status,
      demand: parseInt(form.demand) || 0,
    });
    toast({ title: 'Medicine added', description: form.name });
    setShowAdd(false);
    resetForm();
  };

  const handleUpdate = () => {
    if (!editingMed) return;
    const stock = editingMed.stock;
    const status: Medicine['status'] = stock === 0 ? 'out-of-stock' : stock < 20 ? 'restocking' : 'in-stock';
    updateMedicine(editingMed.id, { ...editingMed, status });
    toast({ title: 'Medicine updated', description: editingMed.name });
    setEditingMed(null);
  };

  const handleDelete = (id: string) => {
    const med = medicines.find(m => m.id === id);
    removeMedicine(id);
    toast({ title: 'Medicine removed', description: med?.name });
    setDeleteConfirm(null);
  };

  const filtered = medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Medicine Inventory</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage all medicines</p>
        </div>
        <Button onClick={() => { resetForm(); setShowAdd(true); }}>
          <Plus className="w-4 h-4 mr-2" /> Add Medicine
        </Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search medicines..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="space-y-3">
        {filtered.map(med => (
          <Card key={med.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Pill className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium text-sm">{med.name}</div>
                  <div className="text-xs text-muted-foreground">{med.category} · ${med.price.toFixed(2)} · Stock: {med.stock}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {med.prescriptionRequired && <Badge variant="outline" className="text-xs">Rx</Badge>}
                <Badge variant={med.status === 'in-stock' ? 'default' : med.status === 'restocking' ? 'secondary' : 'destructive'}>
                  {med.status}
                </Badge>
                <span className="text-xs text-muted-foreground">Demand: {med.demand}%</span>
                <Button size="sm" variant="ghost" onClick={() => setEditingMed({ ...med })}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleteConfirm(med.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && <p className="text-center text-muted-foreground py-8">No medicines found</p>}
      </div>

      {/* Add Medicine Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add New Medicine</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Medicine name" className="mt-1" /></div>
            <div><Label>Category</Label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="e.g. Antibiotics" className="mt-1" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="0" className="mt-1" /></div>
              <div><Label>Price ($)</Label><Input type="number" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0.00" className="mt-1" /></div>
            </div>
            <div><Label>Demand (%)</Label><Input type="number" value={form.demand} onChange={e => setForm(f => ({ ...f, demand: e.target.value }))} placeholder="0" className="mt-1" /></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="rx" checked={form.prescriptionRequired} onChange={e => setForm(f => ({ ...f, prescriptionRequired: e.target.checked }))} className="rounded border-border" />
              <Label htmlFor="rx">Prescription required</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-1" /> Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Medicine Dialog */}
      <Dialog open={!!editingMed} onOpenChange={() => setEditingMed(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Medicine</DialogTitle></DialogHeader>
          {editingMed && (
            <div className="space-y-3 py-2">
              <div><Label>Name</Label><Input value={editingMed.name} onChange={e => setEditingMed(m => m ? { ...m, name: e.target.value } : null)} className="mt-1" /></div>
              <div><Label>Category</Label><Input value={editingMed.category} onChange={e => setEditingMed(m => m ? { ...m, category: e.target.value } : null)} className="mt-1" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Stock</Label><Input type="number" value={editingMed.stock} onChange={e => setEditingMed(m => m ? { ...m, stock: parseInt(e.target.value) || 0 } : null)} className="mt-1" /></div>
                <div><Label>Price ($)</Label><Input type="number" step="0.01" value={editingMed.price} onChange={e => setEditingMed(m => m ? { ...m, price: parseFloat(e.target.value) || 0 } : null)} className="mt-1" /></div>
              </div>
              <div><Label>Demand (%)</Label><Input type="number" value={editingMed.demand} onChange={e => setEditingMed(m => m ? { ...m, demand: parseInt(e.target.value) || 0 } : null)} className="mt-1" /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="rx-edit" checked={editingMed.prescriptionRequired} onChange={e => setEditingMed(m => m ? { ...m, prescriptionRequired: e.target.checked } : null)} className="rounded border-border" />
                <Label htmlFor="rx-edit">Prescription required</Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMed(null)}>Cancel</Button>
            <Button onClick={handleUpdate}><Save className="w-4 h-4 mr-1" /> Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Remove Medicine</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure you want to remove this medicine from inventory?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>
              <Trash2 className="w-4 h-4 mr-1" /> Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ========== PRESCRIPTIONS PAGE ==========
export const PharmacyPrescriptions: React.FC = () => {
  const { medicines } = useHospital();
  const prescriptionMeds = medicines.filter(m => m.prescriptionRequired);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Prescriptions</h1>
      <p className="text-sm text-muted-foreground mb-6">Prescription-linked medicines</p>

      <div className="space-y-3">
        {prescriptionMeds.map(med => (
          <Card key={med.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Pill className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium text-sm">{med.name}</div>
                  <div className="text-xs text-muted-foreground">{med.category} · Demand: {med.demand}%</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={med.status === 'in-stock' ? 'default' : med.status === 'restocking' ? 'secondary' : 'destructive'}>
                  {med.status}
                </Badge>
                <span className="text-sm text-muted-foreground">Stock: {med.stock}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {prescriptionMeds.length === 0 && <p className="text-center text-muted-foreground py-8">No prescription medicines</p>}
      </div>
    </div>
  );
};
