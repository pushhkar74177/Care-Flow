import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useHospital } from "@/contexts/HospitalContext";
import { specialties } from "@/data/mockData";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Plus, Search, Star, Stethoscope, Trash2, TrendingUp, UserCog, Users } from "lucide-react";

const AdminDashboard: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.06 });
  const { appointments, doctors } = useHospital();
  const totalDoctors = doctors.length;
  const todayAppointments = appointments.filter((appointment) => appointment.date === "2026-02-25").length;
  const activeDoctors = doctors.filter((doctor) => doctor.isActive).length;
  const totalPatients = new Set(appointments.map((appointment) => appointment.patientId)).size;

  const specialtyStats = specialties.map((specialty) => ({
    name: specialty,
    doctors: doctors.filter((doctor) => doctor.specialty === specialty).length,
    appointments: appointments.filter((appointment) => appointment.specialty === specialty).length,
  }));

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Operations Overview</div>
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="hero-title">Admin command center</h1>
            <p className="hero-copy mt-3">
              Monitor capacity, appointment flow, and doctor performance with a cleaner, more actionable overview.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3" data-stagger>
            {[
              { label: "Patients", value: totalPatients, icon: Users },
              { label: "Active doctors", value: `${activeDoctors}/${totalDoctors}`, icon: Stethoscope },
              { label: "Today", value: todayAppointments, icon: Calendar },
            ].map((item) => (
              <div key={item.label} className="metric-card min-w-[160px]" data-stagger-item>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">{item.label}</span>
                  <item.icon className="h-4 w-4 text-amber-200" />
                </div>
                <div className="mt-5 font-display text-3xl font-semibold text-white">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="surface-card" data-reveal>
          <CardHeader>
            <CardTitle className="section-heading">Specialty performance</CardTitle>
            <p className="subtle-copy">See where doctor supply and appointment demand are concentrated.</p>
          </CardHeader>
          <CardContent className="space-y-3" data-stagger>
            {specialtyStats.map((stat) => (
              <div
                key={stat.name}
                className="flex items-center justify-between rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
                data-stagger-item
              >
                <div>
                  <div className="font-semibold text-white">{stat.name}</div>
                  <div className="mt-1 text-sm text-slate-400">{stat.doctors} doctors assigned</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl text-amber-200">{stat.appointments}</div>
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-500">appointments</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="surface-card" data-reveal>
          <CardHeader>
            <CardTitle className="section-heading">Recent appointments</CardTitle>
            <p className="subtle-copy">A quick pulse on the latest activity across the hospital.</p>
          </CardHeader>
          <CardContent className="space-y-3" data-stagger>
            {appointments.slice(0, 6).map((appointment) => (
              <div
                key={appointment.id}
                className="rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
                data-stagger-item
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-white">{appointment.patientName}</div>
                    <div className="mt-1 text-sm text-slate-400">
                      {appointment.doctorName} • {appointment.date} at {appointment.time}
                    </div>
                  </div>
                  <StatusBadge status={appointment.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Doctor performance leaderboard</CardTitle>
          <p className="subtle-copy">Top-performing clinicians by rating, availability, and patient trust.</p>
        </CardHeader>
        <CardContent className="grid gap-3 lg:grid-cols-2" data-stagger>
          {doctors.slice(0, 8).map((doctor) => (
            <div
              key={doctor.id}
              className="flex items-center justify-between rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
              data-stagger-item
            >
              <div className="flex items-center gap-4">
                <img src={doctor.avatar} alt={doctor.name} className="h-12 w-12 rounded-2xl border border-white/10 bg-white/5" />
                <div>
                  <div className="font-semibold text-white">{doctor.name}</div>
                  <div className="mt-1 text-sm text-slate-400">{doctor.specialty}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-1 text-amber-200">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="font-semibold text-white">{doctor.rating}</span>
                </div>
                <div className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-500">{doctor.status}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

const SummaryCard: React.FC<{ icon: React.ElementType; label: string; value: string | number }> = ({ icon: Icon, label, value }) => (
  <Card className="metric-card">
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
    status === "confirmed"
      ? "bg-emerald-400/[0.14] text-emerald-200 border-emerald-300/20"
      : status === "pending"
        ? "bg-amber-300/[0.14] text-amber-100 border-amber-200/20"
        : status === "completed"
          ? "bg-cyan-400/14 text-cyan-100 border-cyan-300/20"
          : "bg-rose-400/[0.14] text-rose-100 border-rose-300/20";

  return <Badge className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${classes}`}>{status}</Badge>;
};

export default AdminDashboard;

export const AdminDoctors: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { toast } = useToast();
  const { doctors, addDoctor, updateDoctor, removeDoctor } = useHospital();
  const [search, setSearch] = useState("");
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    name: "",
    email: "",
    password: "",
    specialty: "",
    experience: "",
    bio: "",
    avatar: "",
  });
  const filtered = doctors.filter((doctor) => doctor.name.toLowerCase().includes(search.toLowerCase()));

  const resetDoctorForm = () =>
    setDoctorForm({
      name: "",
      email: "",
      password: "",
      specialty: "",
      experience: "",
      bio: "",
      avatar: "",
    });

  const handleAddDoctor = async () => {
    if (!doctorForm.name || !doctorForm.email || !doctorForm.password || !doctorForm.specialty || !doctorForm.experience) {
      toast({ title: "Fill all required doctor fields", variant: "destructive" });
      return;
    }

    try {
      await addDoctor({
        name: doctorForm.name,
        email: doctorForm.email,
        password: doctorForm.password,
        specialty: doctorForm.specialty,
        experience: Number(doctorForm.experience),
        bio: doctorForm.bio,
        avatar: doctorForm.avatar,
      });
      toast({ title: "Doctor account created", description: doctorForm.name });
      setShowAddDoctor(false);
      resetDoctorForm();
    } catch {
      toast({ title: "Unable to create doctor account", variant: "destructive" });
    }
  };

  const handleToggleActive = (id: string, current: boolean) => {
    updateDoctor(id, { isActive: !current });
    toast({ title: current ? "Doctor deactivated" : "Doctor activated" });
  };

  const handleRemove = (id: string) => {
    const doctor = doctors.find((entry) => entry.id === id);
    removeDoctor(id);
    toast({ title: "Doctor removed", description: doctor?.name });
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Doctor Directory</div>
        <h1 className="hero-title mt-4">Manage your medical roster</h1>
        <p className="hero-copy mt-3">Search, activate, and maintain the doctors available to patients across the network.</p>
      </section>

      <Card className="surface-card" data-reveal>
        <CardContent className="flex flex-col gap-3 p-5 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input placeholder="Search doctors by name..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-11" />
          </div>
          <Button onClick={() => setShowAddDoctor(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Doctor
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2" data-stagger>
        {filtered.map((doctor) => (
          <Card key={doctor.id} className="surface-card" data-stagger-item>
            <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <img src={doctor.avatar} alt={doctor.name} className="h-14 w-14 rounded-2xl border border-white/10 bg-white/5" />
                <div>
                  <div className="font-semibold text-white">{doctor.name}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {doctor.specialty} • {doctor.experience} years experience
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-amber-200">
                    <Star className="h-4 w-4 fill-current" />
                    {doctor.rating}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant={doctor.isActive ? "outline" : "default"} onClick={() => handleToggleActive(doctor.id, doctor.isActive)}>
                  {doctor.isActive ? "Deactivate" : "Activate"}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleRemove(doctor.id)}>
                  <Trash2 className="h-4 w-4 text-rose-300" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showAddDoctor} onOpenChange={setShowAddDoctor}>
        <DialogContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Create Doctor Account</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div>
              <Label className="text-slate-300">Doctor Name</Label>
              <Input value={doctorForm.name} onChange={(event) => setDoctorForm((current) => ({ ...current, name: event.target.value }))} className="mt-2" />
            </div>
            <div>
              <Label className="text-slate-300">Email</Label>
              <Input type="email" value={doctorForm.email} onChange={(event) => setDoctorForm((current) => ({ ...current, email: event.target.value }))} className="mt-2" />
            </div>
            <div>
              <Label className="text-slate-300">Password</Label>
              <Input type="password" value={doctorForm.password} onChange={(event) => setDoctorForm((current) => ({ ...current, password: event.target.value }))} className="mt-2" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-slate-300">Specialty</Label>
                <Select value={doctorForm.specialty} onValueChange={(value) => setDoctorForm((current) => ({ ...current, specialty: value }))}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Choose specialty" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
                    {specialties.map((specialty) => (
                      <SelectItem key={specialty} value={specialty}>
                        {specialty}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-slate-300">Experience (years)</Label>
                <Input type="number" min="0" value={doctorForm.experience} onChange={(event) => setDoctorForm((current) => ({ ...current, experience: event.target.value }))} className="mt-2" />
              </div>
            </div>
            <div>
              <Label className="text-slate-300">Bio</Label>
              <Input value={doctorForm.bio} onChange={(event) => setDoctorForm((current) => ({ ...current, bio: event.target.value }))} className="mt-2" />
            </div>
            <div>
              <Label className="text-slate-300">Avatar URL (optional)</Label>
              <Input value={doctorForm.avatar} onChange={(event) => setDoctorForm((current) => ({ ...current, avatar: event.target.value }))} className="mt-2" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDoctor(false)}>
              Cancel
            </Button>
            <Button onClick={() => void handleAddDoctor()}>
              Create Doctor
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const AdminAppointments: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { appointments } = useHospital();

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Appointment Operations</div>
        <h1 className="hero-title mt-4">System-wide appointment flow</h1>
        <p className="hero-copy mt-3">Track scheduling, outcomes, and bottlenecks across every role and department.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-4" data-stagger>
        <SummaryCard icon={Calendar} label="All appointments" value={appointments.length} />
        <SummaryCard icon={TrendingUp} label="Confirmed" value={appointments.filter((item) => item.status === "confirmed").length} />
        <SummaryCard icon={Users} label="Patients" value={new Set(appointments.map((item) => item.patientId)).size} />
        <SummaryCard icon={UserCog} label="Doctors" value={new Set(appointments.map((item) => item.doctorId)).size} />
      </div>

      <Card className="surface-card" data-reveal>
        <CardContent className="space-y-3 p-5" data-stagger>
          {appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="flex flex-col gap-3 rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 md:flex-row md:items-center md:justify-between"
              data-stagger-item
            >
              <div>
                  <div className="font-semibold text-white">{`${appointment.patientName} -> ${appointment.doctorName}`}</div>
                <div className="mt-1 text-sm text-slate-400">
                  {appointment.specialty} • {appointment.date} at {appointment.time}
                </div>
              </div>
              <StatusBadge status={appointment.status} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export const AdminPharmacy: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { medicines } = useHospital();

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Medication Oversight</div>
        <h1 className="hero-title mt-4">Hospital pharmacy snapshot</h1>
        <p className="hero-copy mt-3">Keep stock health, shortages, and restocking demand visible at a glance.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-3" data-stagger>
        <SummaryCard icon={TrendingUp} label="In stock" value={medicines.filter((item) => item.status === "in-stock").length} />
        <SummaryCard icon={Calendar} label="Restocking" value={medicines.filter((item) => item.status === "restocking").length} />
        <SummaryCard icon={Users} label="Out of stock" value={medicines.filter((item) => item.status === "out-of-stock").length} />
      </div>

      <Card className="surface-card" data-reveal>
        <CardContent className="space-y-3 p-5" data-stagger>
          {medicines.map((medicine) => (
            <div
              key={medicine.id}
              className="flex flex-col gap-3 rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 md:flex-row md:items-center md:justify-between"
              data-stagger-item
            >
              <div>
                <div className="font-semibold text-white">{medicine.name}</div>
                <div className="mt-1 text-sm text-slate-400">
                  {medicine.category} • Stock {medicine.stock}
                </div>
              </div>
              <StatusBadge status={medicine.status} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export const AdminAnalytics: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { appointments, doctors } = useHospital();
  const confirmed = appointments.filter((appointment) => appointment.status === "confirmed").length;
  const completed = appointments.filter((appointment) => appointment.status === "completed").length;
  const noShows = appointments.filter((appointment) => appointment.status === "no-show").length;
  const pending = appointments.filter((appointment) => appointment.status === "pending").length;

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Performance Signals</div>
        <h1 className="hero-title mt-4">Analytics that feel readable</h1>
        <p className="hero-copy mt-3">The dashboard now highlights operational outcomes with stronger hierarchy and cleaner emphasis.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-4" data-stagger>
        <SummaryCard icon={TrendingUp} label="Confirmed" value={confirmed} />
        <SummaryCard icon={Calendar} label="Completed" value={completed} />
        <SummaryCard icon={Users} label="Pending" value={pending} />
        <SummaryCard icon={UserCog} label="No-shows" value={noShows} />
      </div>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Top-rated doctors</CardTitle>
          <p className="subtle-copy">Sorted by rating and total patient reviews.</p>
        </CardHeader>
        <CardContent className="space-y-3" data-stagger>
          {[...doctors]
            .sort((left, right) => right.rating - left.rating)
            .slice(0, 5)
            .map((doctor, index) => (
              <div
                key={doctor.id}
                className="flex items-center justify-between rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
                data-stagger-item
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.06] font-display text-sm text-slate-300">
                    #{index + 1}
                  </div>
                  <img src={doctor.avatar} alt={doctor.name} className="h-12 w-12 rounded-2xl border border-white/10 bg-white/5" />
                  <div>
                    <div className="font-semibold text-white">{doctor.name}</div>
                    <div className="mt-1 text-sm text-slate-400">{doctor.specialty}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-amber-200">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="font-semibold text-white">{doctor.rating}</span>
                  </div>
                  <div className="mt-1 text-sm text-slate-400">{doctor.totalRatings} reviews</div>
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
};
