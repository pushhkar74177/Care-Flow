import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHospital } from "@/contexts/HospitalContext";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";
import type { Medicine } from "@/data/mockData";
import { AlertTriangle, CheckCircle, Edit, Package, Pill, Plus, Save, Search, Trash2, TrendingUp } from "lucide-react";

const PharmacyDashboard: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.06 });
  const { medicines } = useHospital();
  const inStock = medicines.filter((medicine) => medicine.status === "in-stock").length;
  const outOfStock = medicines.filter((medicine) => medicine.status === "out-of-stock").length;
  const restocking = medicines.filter((medicine) => medicine.status === "restocking").length;
  const highDemand = medicines.filter((medicine) => medicine.demand > 75).length;

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Inventory Control</div>
        <h1 className="hero-title mt-4">Pharmacy dashboard</h1>
        <p className="hero-copy mt-3">Track stock health, supply risk, and medicine demand in a cleaner operations view.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-4" data-stagger>
        <StatCard icon={CheckCircle} label="In Stock" value={inStock} />
        <StatCard icon={AlertTriangle} label="Out of Stock" value={outOfStock} />
        <StatCard icon={Package} label="Restocking" value={restocking} />
        <StatCard icon={TrendingUp} label="High Demand" value={highDemand} />
      </div>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">High demand medicines</CardTitle>
          <p className="subtle-copy">Prioritize medicines with demand pressure before supply turns risky.</p>
        </CardHeader>
        <CardContent className="space-y-3" data-stagger>
          {medicines
            .filter((medicine) => medicine.demand > 70)
            .sort((left, right) => right.demand - left.demand)
            .map((medicine) => (
              <div
                key={medicine.id}
                className="flex flex-col gap-3 rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 md:flex-row md:items-center md:justify-between"
                data-stagger-item
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-white">{medicine.name}</div>
                    <div className="mt-1 text-sm text-slate-400">
                      {medicine.category} • Stock {medicine.stock}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-amber-200">Demand {medicine.demand}%</div>
                  <StatusBadge status={medicine.status} />
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ElementType; label: string; value: number }> = ({ icon: Icon, label, value }) => (
  <Card className="metric-card" data-stagger-item>
    <CardContent className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-400">{label}</div>
          <div className="mt-4 font-display text-3xl font-semibold text-white">{value}</div>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </CardContent>
  </Card>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const classes =
    status === "in-stock"
      ? "bg-emerald-400/[0.14] text-emerald-200 border-emerald-300/20"
      : status === "restocking"
        ? "bg-amber-300/[0.14] text-amber-100 border-amber-200/20"
        : "bg-rose-400/[0.14] text-rose-100 border-rose-300/20";

  return <Badge className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${classes}`}>{status}</Badge>;
};

export default PharmacyDashboard;

export const PharmacyInventory: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { toast } = useToast();
  const { medicines, addMedicine, updateMedicine, removeMedicine } = useHospital();
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: "",
    stock: "",
    price: "",
    prescriptionRequired: false,
    status: "in-stock" as Medicine["status"],
    demand: "",
  });

  const resetForm = () =>
    setForm({
      name: "",
      category: "",
      stock: "",
      price: "",
      prescriptionRequired: false,
      status: "in-stock",
      demand: "",
    });

  const handleAdd = () => {
    if (!form.name || !form.category) {
      toast({ title: "Please fill in name and category", variant: "destructive" });
      return;
    }

    const stock = parseInt(form.stock, 10) || 0;
    const status: Medicine["status"] = stock === 0 ? "out-of-stock" : stock < 20 ? "restocking" : "in-stock";
    addMedicine({
      id: `med-${Date.now()}`,
      name: form.name,
      category: form.category,
      stock,
      price: parseFloat(form.price) || 0,
      prescriptionRequired: form.prescriptionRequired,
      status,
      demand: parseInt(form.demand, 10) || 0,
    });
    toast({ title: "Medicine added", description: form.name });
    setShowAdd(false);
    resetForm();
  };

  const handleUpdate = () => {
    if (!editingMed) return;
    const stock = editingMed.stock;
    const status: Medicine["status"] = stock === 0 ? "out-of-stock" : stock < 20 ? "restocking" : "in-stock";
    updateMedicine(editingMed.id, { ...editingMed, status });
    toast({ title: "Medicine updated", description: editingMed.name });
    setEditingMed(null);
  };

  const handleDelete = (id: string) => {
    const medicine = medicines.find((entry) => entry.id === id);
    removeMedicine(id);
    toast({ title: "Medicine removed", description: medicine?.name });
    setDeleteConfirm(null);
  };

  const filtered = medicines.filter((medicine) => medicine.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Inventory Workspace</div>
        <h1 className="hero-title mt-4">Manage medicine inventory</h1>
        <p className="hero-copy mt-3">Add, edit, and clean up medicine records from a more deliberate and modern inventory surface.</p>
      </section>

      <Card className="surface-card" data-reveal>
        <CardContent className="flex flex-col gap-3 p-5 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input placeholder="Search medicines..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-11" />
          </div>
          <Button onClick={() => { resetForm(); setShowAdd(true); }}>
            <Plus className="mr-2 h-4 w-4" />
            Add Medicine
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4" data-stagger>
        {filtered.map((medicine) => (
          <Card key={medicine.id} className="surface-card" data-stagger-item>
            <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
                  <Pill className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-white">{medicine.name}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {medicine.category} • ${medicine.price.toFixed(2)} • Stock {medicine.stock}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {medicine.prescriptionRequired && <Badge className="rounded-full border border-white/[0.12] bg-white/[0.08] px-3 py-1 text-xs text-slate-200">Rx</Badge>}
                <StatusBadge status={medicine.status} />
                <span className="text-sm text-slate-400">Demand {medicine.demand}%</span>
                <Button size="icon" variant="ghost" onClick={() => setEditingMed({ ...medicine })}>
                  <Edit className="h-4 w-4 text-slate-300" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => setDeleteConfirm(medicine.id)}>
                  <Trash2 className="h-4 w-4 text-rose-200" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && <div className="surface-card p-8 text-center text-slate-400">No medicines found.</div>}
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Add New Medicine</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Medicine name" className="mt-2" />
            </div>
            <div>
              <Label>Category</Label>
              <Input value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} placeholder="Example: Antibiotics" className="mt-2" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Stock</Label>
                <Input type="number" value={form.stock} onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))} placeholder="0" className="mt-2" />
              </div>
              <div>
                <Label>Price ($)</Label>
                <Input type="number" step="0.01" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} placeholder="0.00" className="mt-2" />
              </div>
            </div>
            <div>
              <Label>Demand (%)</Label>
              <Input type="number" value={form.demand} onChange={(event) => setForm((current) => ({ ...current, demand: event.target.value }))} placeholder="0" className="mt-2" />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={form.prescriptionRequired} onChange={(event) => setForm((current) => ({ ...current, prescriptionRequired: event.target.checked }))} className="rounded border-white/20 bg-transparent" />
              Prescription required
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingMed} onOpenChange={() => setEditingMed(null)}>
        <DialogContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Edit Medicine</DialogTitle>
          </DialogHeader>
          {editingMed && (
            <div className="grid gap-3 py-2">
              <div>
                <Label>Name</Label>
                <Input value={editingMed.name} onChange={(event) => setEditingMed((current) => (current ? { ...current, name: event.target.value } : null))} className="mt-2" />
              </div>
              <div>
                <Label>Category</Label>
                <Input value={editingMed.category} onChange={(event) => setEditingMed((current) => (current ? { ...current, category: event.target.value } : null))} className="mt-2" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Stock</Label>
                  <Input type="number" value={editingMed.stock} onChange={(event) => setEditingMed((current) => (current ? { ...current, stock: parseInt(event.target.value, 10) || 0 } : null))} className="mt-2" />
                </div>
                <div>
                  <Label>Price ($)</Label>
                  <Input type="number" step="0.01" value={editingMed.price} onChange={(event) => setEditingMed((current) => (current ? { ...current, price: parseFloat(event.target.value) || 0 } : null))} className="mt-2" />
                </div>
              </div>
              <div>
                <Label>Demand (%)</Label>
                <Input type="number" value={editingMed.demand} onChange={(event) => setEditingMed((current) => (current ? { ...current, demand: parseInt(event.target.value, 10) || 0 } : null))} className="mt-2" />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={editingMed.prescriptionRequired} onChange={(event) => setEditingMed((current) => (current ? { ...current, prescriptionRequired: event.target.checked } : null))} className="rounded border-white/20 bg-transparent" />
                Prescription required
              </label>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMed(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Remove Medicine</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-400">Are you sure you want to remove this medicine from inventory?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const PharmacyPrescriptions: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { medicines, prescriptionRequests, updatePrescriptionRequest } = useHospital();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const prescriptionMeds = medicines.filter((medicine) => medicine.prescriptionRequired);
  const filteredRequests = prescriptionRequests.filter((request) => statusFilter === "all" || request.status === statusFilter);

  const handleDecision = async (id: string, status: "approved" | "rejected") => {
    try {
      await updatePrescriptionRequest(id, { status });
      toast({ title: `Prescription request ${status}` });
    } catch {
      toast({ title: "Unable to update request", variant: "destructive" });
    }
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Prescription Catalog</div>
        <h1 className="hero-title mt-4">Prescription medicines</h1>
        <p className="hero-copy mt-3">A cleaner list of regulated inventory, availability, and demand pressure.</p>
      </section>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Prescription request queue</CardTitle>
          <p className="subtle-copy">Review pending medicine orders coming from patients.</p>
        </CardHeader>
        <CardContent className="space-y-3" data-stagger>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={statusFilter === "pending" ? "default" : "outline"} onClick={() => setStatusFilter("pending")}>
              Pending
            </Button>
            <Button size="sm" variant={statusFilter === "approved" ? "default" : "outline"} onClick={() => setStatusFilter("approved")}>
              Approved
            </Button>
            <Button size="sm" variant={statusFilter === "rejected" ? "default" : "outline"} onClick={() => setStatusFilter("rejected")}>
              Rejected
            </Button>
            <Button size="sm" variant={statusFilter === "all" ? "default" : "outline"} onClick={() => setStatusFilter("all")}>
              All
            </Button>
          </div>
          {filteredRequests.length === 0 && (
            <div className="rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-8 text-center text-slate-400">
              No prescription requests in this view.
            </div>
          )}
          {filteredRequests.map((request) => (
            <div
              key={request.id}
              className="flex flex-col gap-4 rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
              data-stagger-item
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="font-semibold text-white">{request.patientName}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {request.items.map((item) => `${item.name} x${item.qty}`).join(", ")}
                  </div>
                  <div className="mt-1 text-sm text-slate-400">
                    {request.doctorName} • {request.fulfillmentType} • Total Rs. {request.total.toFixed(2)}
                  </div>
                </div>
                <StatusBadge status={request.status} />
              </div>
              {request.status === "pending" && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => void handleDecision(request.id, "approved")}>
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => void handleDecision(request.id, "rejected")}>
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="space-y-4" data-stagger>
        {prescriptionMeds.map((medicine) => (
          <Card key={medicine.id} className="surface-card" data-stagger-item>
            <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
                  <Pill className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-white">{medicine.name}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {medicine.category} • Demand {medicine.demand}%
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={medicine.status} />
                <span className="text-sm text-slate-400">Stock {medicine.stock}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {prescriptionMeds.length === 0 && <div className="surface-card p-8 text-center text-slate-400">No prescription medicines.</div>}
      </div>
    </div>
  );
};
