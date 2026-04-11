import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useHospital } from "@/contexts/HospitalContext";
import { prescriptionAPI } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";
import type { Doctor } from "@/data/mockData";
import { AlertTriangle, Calendar, CheckCircle, Clock, Flag, Pill } from "lucide-react";

const DoctorDashboard: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.06 });
  const { user } = useAuth();
  const { toast } = useToast();
  const { appointments, doctors, prescriptionRequests, updateDoctor, updatePrescriptionRequest } = useHospital();
  const doctor = doctors.find((entry) => entry.userId === user?.id);
  const myAppointments = appointments.filter((appointment) => appointment.doctorId === doctor?.id);
  const today = myAppointments.filter((appointment) => appointment.date === "2026-02-25");
  const pending = myAppointments.filter((appointment) => appointment.status === "pending");
  const confirmed = myAppointments.filter((appointment) => appointment.status === "confirmed");
  const pendingPrescriptionRequests = prescriptionRequests.filter((request) => request.status === "pending");

  const handleStatusChange = (status: Doctor["status"]) => {
    if (!doctor) return;
    updateDoctor(doctor.id, { status });
    toast({ title: `Status updated to ${status}` });
  };

  const handlePrescriptionDecision = async (id: string, status: "approved" | "rejected") => {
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
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="eyebrow">Clinical Workspace</div>
            <h1 className="hero-title mt-4">{doctor?.name || "Doctor Dashboard"}</h1>
            <p className="hero-copy mt-3">
              {doctor?.specialty || "Specialist care"} with a clearer view of appointments, no-shows, and prescription demand.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <div className="mb-2 text-sm text-slate-400">Current status</div>
            <Select defaultValue={doctor?.status || "available"} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="busy">Busy</SelectItem>
                <SelectItem value="on-leave">On Leave</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-5" data-stagger>
        <MetricCard icon={Calendar} label="Today" value={today.length} />
        <MetricCard icon={Clock} label="Pending" value={pending.length} />
        <MetricCard icon={CheckCircle} label="Confirmed" value={confirmed.length} />
        <MetricCard icon={AlertTriangle} label="No-shows" value={myAppointments.filter((appointment) => appointment.status === "no-show").length} />
        <MetricCard icon={Pill} label="Rx Requests" value={pendingPrescriptionRequests.length} />
      </div>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Appointment requests</CardTitle>
          <p className="subtle-copy">Patients waiting for your confirmation, completion, or follow-up.</p>
        </CardHeader>
        <CardContent className="space-y-3" data-stagger>
          {myAppointments.length === 0 && <div className="rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-8 text-center text-slate-400">No appointments scheduled.</div>}
          {myAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="flex flex-col gap-4 rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 lg:flex-row lg:items-center lg:justify-between"
              data-stagger-item
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-cyan-300 font-semibold text-slate-950">
                  {appointment.patientName.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-white">{appointment.patientName}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {appointment.date} at {appointment.time}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={appointment.status} />
                {appointment.followUpRequired && (
                  <Badge className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.12] px-3 py-1 text-xs text-cyan-100">
                    Follow-up
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Prescription requests</CardTitle>
          <p className="subtle-copy">Review medicine purchase requests submitted by patients.</p>
        </CardHeader>
        <CardContent className="space-y-3" data-stagger>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-[20px] border border-white/[0.08] bg-white/[0.04] px-4 py-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Pending</div>
              <div className="mt-2 font-display text-2xl text-white">{prescriptionRequests.filter((request) => request.status === "pending").length}</div>
            </div>
            <div className="rounded-[20px] border border-white/[0.08] bg-white/[0.04] px-4 py-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Approved</div>
              <div className="mt-2 font-display text-2xl text-white">{prescriptionRequests.filter((request) => request.status === "approved").length}</div>
            </div>
            <div className="rounded-[20px] border border-white/[0.08] bg-white/[0.04] px-4 py-4">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Rejected</div>
              <div className="mt-2 font-display text-2xl text-white">{prescriptionRequests.filter((request) => request.status === "rejected").length}</div>
            </div>
          </div>
          {prescriptionRequests.length === 0 && (
            <div className="rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-8 text-center text-slate-400">
              No prescription requests yet.
            </div>
          )}
          {prescriptionRequests.map((request) => (
            <div
              key={request.id}
              className="flex flex-col gap-4 rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
              data-stagger-item
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="font-semibold text-white">{request.patientName}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {request.doctorName} • {request.fulfillmentType}
                  </div>
                  <div className="mt-1 text-sm text-slate-400">
                    {request.items.map((item) => `${item.name} x${item.qty}`).join(", ")}
                  </div>
                </div>
                <StatusBadge status={request.status} />
              </div>
              {request.status === "pending" && (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => void handlePrescriptionDecision(request.id, "approved")}>
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => void handlePrescriptionDecision(request.id, "rejected")}>
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

const MetricCard: React.FC<{ icon: React.ElementType; label: string; value: number }> = ({ icon: Icon, label, value }) => (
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
    status === "confirmed"
      ? "bg-emerald-400/[0.14] text-emerald-200 border-emerald-300/20"
      : status === "pending"
        ? "bg-amber-300/[0.14] text-amber-100 border-amber-200/20"
        : status === "completed"
          ? "bg-cyan-400/14 text-cyan-100 border-cyan-300/20"
          : "bg-rose-400/[0.14] text-rose-100 border-rose-300/20";

  return <Badge className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${classes}`}>{status}</Badge>;
};

export default DoctorDashboard;

export const DoctorSchedule: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { user } = useAuth();
  const { appointments, doctors } = useHospital();
  const doctor = doctors.find((entry) => entry.userId === user?.id);
  const myAppointments = appointments.filter(
    (appointment) => appointment.doctorId === doctor?.id && ["confirmed", "pending"].includes(appointment.status),
  );

  const grouped = myAppointments.reduce<Record<string, typeof myAppointments>>((accumulator, appointment) => {
    if (!accumulator[appointment.date]) accumulator[appointment.date] = [];
    accumulator[appointment.date].push(appointment);
    return accumulator;
  }, {});

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Schedule View</div>
        <h1 className="hero-title mt-4">Upcoming consultations</h1>
        <p className="hero-copy mt-3">A calmer schedule layout for seeing upcoming blocks at a glance.</p>
      </section>

      {Object.entries(grouped)
        .sort()
        .map(([date, items]) => (
          <Card key={date} className="surface-card" data-reveal>
            <CardHeader>
              <CardTitle className="section-heading">{date}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3" data-stagger>
              {items
                .sort((left, right) => left.time.localeCompare(right.time))
                .map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
                    data-stagger-item
                  >
                    <div className="flex items-center gap-4">
                      <div className="font-display text-xl text-amber-200">{appointment.time}</div>
                      <div>
                        <div className="font-semibold text-white">{appointment.patientName}</div>
                        <div className="mt-1 text-sm text-slate-400">{appointment.specialty}</div>
                      </div>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </div>
                ))}
            </CardContent>
          </Card>
        ))}
      {Object.keys(grouped).length === 0 && <div className="surface-card p-8 text-center text-slate-400">No scheduled appointments.</div>}
    </div>
  );
};

export const DoctorAppointments: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { user } = useAuth();
  const { toast } = useToast();
  const { appointments, doctors, updateAppointment } = useHospital();
  const doctor = doctors.find((entry) => entry.userId === user?.id);
  const myAppointments = appointments.filter((appointment) => appointment.doctorId === doctor?.id);

  const handleConfirm = (id: string) => {
    updateAppointment(id, { status: "confirmed" });
    toast({ title: "Confirmed" });
  };
  const handleDecline = (id: string) => {
    updateAppointment(id, { status: "cancelled" });
    toast({ title: "Declined" });
  };
  const handleNoShow = (id: string) => {
    updateAppointment(id, { status: "no-show" });
    toast({ title: "Flagged as no-show" });
  };
  const handleComplete = (id: string) => {
    updateAppointment(id, { status: "completed" });
    toast({ title: "Completed" });
  };
  const handleFollowUp = (id: string, current: boolean) => {
    updateAppointment(id, { followUpRequired: !current });
    toast({ title: current ? "Follow-up removed" : "Follow-up required" });
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Patient Queue</div>
        <h1 className="hero-title mt-4">Manage appointment outcomes</h1>
        <p className="hero-copy mt-3">Confirm, complete, decline, or flag no-shows from one cleaner list.</p>
      </section>

      <div className="space-y-4" data-stagger>
        {myAppointments.map((appointment) => (
          <Card key={appointment.id} className="surface-card" data-stagger-item>
            <CardContent className="flex flex-col gap-4 p-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="font-semibold text-white">{appointment.patientName}</div>
                <div className="mt-1 text-sm text-slate-400">
                  {appointment.date} • {appointment.time}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {appointment.followUpRequired && (
                  <Badge className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.12] px-3 py-1 text-xs text-cyan-100">
                    Follow-up
                  </Badge>
                )}
                <StatusBadge status={appointment.status} />
                {appointment.status === "pending" && (
                  <>
                    <Button size="sm" onClick={() => handleConfirm(appointment.id)}>
                      Confirm
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDecline(appointment.id)}>
                      Decline
                    </Button>
                  </>
                )}
                {appointment.status === "confirmed" && (
                  <>
                    <Button size="sm" onClick={() => handleComplete(appointment.id)}>
                      Complete
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleNoShow(appointment.id)}>
                      No-show
                    </Button>
                  </>
                )}
                {(appointment.status === "completed" || appointment.status === "confirmed") && (
                  <Button size="sm" variant="ghost" onClick={() => handleFollowUp(appointment.id, !!appointment.followUpRequired)}>
                    <Flag className={`h-4 w-4 ${appointment.followUpRequired ? "text-amber-200" : "text-slate-400"}`} />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const DoctorPrescriptions: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { user } = useAuth();
  const { toast } = useToast();
  const { appointments, doctors, medicines } = useHospital();
  const doctor = doctors.find((entry) => entry.userId === user?.id);
  const eligibleAppointments = appointments.filter(
    (appointment) =>
      appointment.doctorId === doctor?.id &&
      (appointment.status === "confirmed" || appointment.status === "completed"),
  );
  const prescriptionMedicines = medicines.filter((medicine) => medicine.prescriptionRequired);
  const [appointmentId, setAppointmentId] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState([{ medicineId: "", quantity: 1, instructions: "" }]);

  const selectedAppointment = eligibleAppointments.find((appointment) => appointment.id === appointmentId);

  const selectedSummary = useMemo(
    () =>
      items
        .map((item) => {
          const medicine = prescriptionMedicines.find((entry) => entry.id === item.medicineId);
          if (!medicine) return null;
          return `${medicine.name} x${item.quantity}`;
        })
        .filter(Boolean)
        .join(", "),
    [items, prescriptionMedicines],
  );

  const updateItem = (index: number, next: Partial<(typeof items)[number]>) => {
    setItems((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...next } : item)));
  };

  const addItemRow = () => {
    setItems((current) => [...current, { medicineId: "", quantity: 1, instructions: "" }]);
  };

  const removeItemRow = (index: number) => {
    setItems((current) => (current.length === 1 ? current : current.filter((_, itemIndex) => itemIndex !== index)));
  };

  const handleSubmit = async () => {
    const normalizedItems = items
      .filter((item) => item.medicineId)
      .map((item) => ({
        medicineId: item.medicineId,
        quantity: Number(item.quantity) || 1,
        instructions: item.instructions.trim() || undefined,
      }));

    if (!appointmentId || normalizedItems.length === 0) {
      toast({ title: "Select an appointment and at least one medicine", variant: "destructive" });
      return;
    }

    try {
      setSaving(true);
      await prescriptionAPI.createPrescription({
        appointmentId,
        medicines: normalizedItems,
        notes: notes.trim(),
      });

      setAppointmentId("");
      setNotes("");
      setItems([{ medicineId: "", quantity: 1, instructions: "" }]);
      toast({ title: "Prescription created successfully" });
    } catch (error: any) {
      toast({
        title: error?.response?.data?.error || "Unable to create prescription",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Prescription Desk</div>
        <h1 className="hero-title mt-4">Generate prescriptions</h1>
        <p className="hero-copy mt-3">
          Create a prescription for a confirmed consultation and attach the medicines with dosage instructions.
        </p>
      </section>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">New prescription</CardTitle>
          <p className="subtle-copy">Choose one of your appointments, then add the medicines the patient should receive.</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-200">Appointment</div>
              <Select value={appointmentId} onValueChange={setAppointmentId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select appointment" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
                  {eligibleAppointments.map((appointment) => (
                    <SelectItem key={appointment.id} value={appointment.id}>
                      {appointment.patientName} - {appointment.date} {appointment.time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-200">Doctor</div>
              <div className="rounded-[20px] border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-slate-300">
                {doctor?.name || "Doctor account"}
              </div>
            </div>
          </div>

          {selectedAppointment && (
            <div className="rounded-[22px] border border-cyan-300/15 bg-cyan-300/[0.08] px-4 py-4 text-sm text-cyan-50">
              Patient: {selectedAppointment.patientName} | Appointment: {selectedAppointment.date} at {selectedAppointment.time}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-slate-200">Medicines</div>
              <Button type="button" size="sm" variant="outline" onClick={addItemRow}>
                Add medicine
              </Button>
            </div>

            {items.map((item, index) => (
              <div key={`${index}-${item.medicineId}`} className="grid gap-3 rounded-[22px] border border-white/[0.08] bg-white/[0.04] p-4 lg:grid-cols-[1.5fr_120px_1fr_100px]">
                <select
                  value={item.medicineId}
                  onChange={(event) => updateItem(index, { medicineId: event.target.value })}
                  className="rounded-[16px] border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none"
                >
                  <option value="">Select medicine</option>
                  {prescriptionMedicines.map((medicine) => (
                    <option key={medicine.id} value={medicine.id}>
                      {medicine.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(event) => updateItem(index, { quantity: Math.max(1, Number(event.target.value) || 1) })}
                  className="rounded-[16px] border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none"
                  placeholder="Qty"
                />
                <input
                  type="text"
                  value={item.instructions}
                  onChange={(event) => updateItem(index, { instructions: event.target.value })}
                  className="rounded-[16px] border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none"
                  placeholder="Instructions"
                />
                <Button type="button" size="sm" variant="ghost" onClick={() => removeItemRow(index)}>
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-200">Doctor notes</div>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none"
              placeholder="Add extra notes for the patient or pharmacist"
            />
          </div>

          <div className="rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 text-sm text-slate-300">
            {selectedSummary || "No medicines selected yet."}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" disabled={saving || eligibleAppointments.length === 0} onClick={() => void handleSubmit()}>
              {saving ? "Saving..." : "Create prescription"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAppointmentId("");
                setNotes("");
                setItems([{ medicineId: "", quantity: 1, instructions: "" }]);
              }}
            >
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {eligibleAppointments.length === 0 && (
        <div className="surface-card p-8 text-center text-slate-400" data-reveal>
          No confirmed or completed appointments are available for prescription generation yet.
        </div>
      )}
    </div>
  );
};
