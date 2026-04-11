import React, { useState } from "react";
import { useHospital } from "@/contexts/HospitalContext";
import { useAuth } from "@/contexts/AuthContext";
import { specialties, timeSlots } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";
import { Calendar, Search, ShoppingCart, Star, Trash2, X, Pill } from "lucide-react";

const PatientDashboard: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.06 });
  const { user } = useAuth();
  const { appointments, doctors } = useHospital();
  const myAppointments = appointments.filter((appointment) => appointment.patientId === user?.id);
  const upcoming = myAppointments.filter((appointment) => ["pending", "confirmed"].includes(appointment.status));
  const completed = myAppointments.filter((appointment) => appointment.status === "completed");

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Personal Care Hub</div>
        <h1 className="hero-title mt-4">Welcome back, {user?.name?.split(" ")[0]}</h1>
        <p className="hero-copy mt-3">Your visits, doctor discovery, and prescribed medicines now live in a calmer, more polished patient view.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-3" data-stagger>
        <StatCard title="Upcoming" value={upcoming.length} subtitle="appointments on deck" />
        <StatCard title="Completed" value={completed.length} subtitle="successful visits" />
        <StatCard title="Available Doctors" value={doctors.filter((doctor) => doctor.status === "available").length} subtitle="ready for booking" />
      </div>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Upcoming appointments</CardTitle>
          <p className="subtle-copy">A cleaner snapshot of your next scheduled consultations.</p>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <div className="rounded-[24px] border border-white/[0.08] bg-white/[0.04] p-8 text-center text-slate-400">No upcoming appointments scheduled.</div>
          ) : (
            <div className="space-y-3" data-stagger>
              {upcoming.slice(0, 3).map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-col gap-4 rounded-[24px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 md:flex-row md:items-center md:justify-between"
                  data-stagger-item
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-cyan-300 font-semibold text-slate-950">
                      {appointment.doctorName.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{appointment.doctorName}</div>
                      <div className="mt-1 text-sm text-slate-400">{appointment.specialty}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right text-sm text-slate-300">
                      <div>{appointment.date}</div>
                      <div className="text-slate-500">{appointment.time}</div>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; subtitle: string }> = ({ title, value, subtitle }) => (
  <Card className="metric-card" data-stagger-item>
    <CardContent className="p-5">
      <div className="text-sm text-slate-400">{title}</div>
      <div className="mt-4 font-display text-4xl font-semibold text-white">{value}</div>
      <div className="mt-2 text-sm text-slate-500">{subtitle}</div>
    </CardContent>
  </Card>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const classes =
    status === "confirmed"
      ? "bg-emerald-400/[0.14] text-emerald-200 border-emerald-300/20"
      : status === "completed"
        ? "bg-cyan-400/14 text-cyan-100 border-cyan-300/20"
        : status === "no-show"
        ? "bg-rose-400/[0.14] text-rose-100 border-rose-300/20"
          : "bg-amber-300/[0.14] text-amber-100 border-amber-200/20";

  return <Badge className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${classes}`}>{status}</Badge>;
};

export default PatientDashboard;

export const PatientDoctors: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { user } = useAuth();
  const { doctors, addAppointment } = useHospital();
  const { toast } = useToast();
  const minBookingDate = new Date().toISOString().split("T")[0];
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("all");
  const [bookingDoctor, setBookingDoctor] = useState<typeof doctors[0] | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");

  const filtered = doctors.filter((doctor) => {
    const matchSearch = doctor.name.toLowerCase().includes(search.toLowerCase());
    const matchSpecialty = specialty === "all" || doctor.specialty === specialty;
    return matchSearch && matchSpecialty && doctor.isActive;
  });

  const handleBook = () => {
    if (!bookingDate || !bookingTime || !bookingDoctor || !user) {
      toast({ title: "Please select date and time", variant: "destructive" });
      return;
    }

    addAppointment({
      id: `apt-${Date.now()}`,
      patientId: user.id,
      patientName: user.name,
      doctorId: bookingDoctor.id,
      doctorName: bookingDoctor.name,
      specialty: bookingDoctor.specialty,
      date: bookingDate,
      time: bookingTime,
      status: "pending",
    });

    toast({ title: "Appointment booked", description: `With ${bookingDoctor.name} on ${bookingDate} at ${bookingTime}` });
    setBookingDoctor(null);
    setBookingDate("");
    setBookingTime("");
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Doctor Discovery</div>
        <h1 className="hero-title mt-4">Find the right specialist faster</h1>
        <p className="hero-copy mt-3">Search by doctor or specialty, then book from a card layout that feels more intentional and easier to trust.</p>
      </section>

      <Card className="surface-card" data-reveal>
        <CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input placeholder="Search doctors by name..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-11" />
          </div>
          <Select value={specialty} onValueChange={setSpecialty}>
            <SelectTrigger>
              <SelectValue placeholder="Select specialty" />
            </SelectTrigger>
            <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
              <SelectItem value="all">All Specialties</SelectItem>
              {specialties.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2" data-stagger>
        {filtered.map((doctor) => (
          <Card key={doctor.id} className="surface-card overflow-hidden" data-stagger-item>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <img src={doctor.avatar} alt={doctor.name} className="h-16 w-16 rounded-[22px] border border-white/10 bg-white/5" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">{doctor.name}</h3>
                      <p className="mt-1 text-sm text-slate-400">{doctor.specialty}</p>
                    </div>
                    <StatusBadge status={doctor.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-400">
                    <span>{doctor.experience} years experience</span>
                    <span className="flex items-center gap-1 text-amber-200">
                      <Star className="h-4 w-4 fill-current" />
                      {doctor.rating} ({doctor.totalRatings} reviews)
                    </span>
                  </div>
                  <Button className="mt-5 w-full" disabled={doctor.status !== "available"} onClick={() => setBookingDoctor(doctor)}>
                    {doctor.status === "available" ? "Book Appointment" : "Not Available"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!bookingDoctor} onOpenChange={() => setBookingDoctor(null)}>
        <DialogContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Book Appointment</DialogTitle>
            <p className="text-sm text-slate-400">with {bookingDoctor?.name}</p>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div>
              <label className="text-sm text-slate-300">Select Date</label>
              <Input type="date" value={bookingDate} onChange={(event) => setBookingDate(event.target.value)} min={minBookingDate} className="mt-2" />
            </div>
            <div>
              <label className="text-sm text-slate-300">Select Time</label>
              <Select value={bookingTime} onValueChange={setBookingTime}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Choose a time slot" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setBookingDoctor(null)}>
              Cancel
            </Button>
            <Button onClick={handleBook}>Confirm Booking</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const PatientAppointments: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { user } = useAuth();
  const { appointments, updateAppointment } = useHospital();
  const { toast } = useToast();
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const myAppointments = appointments.filter((appointment) => appointment.patientId === user?.id);
  const upcoming = myAppointments.filter((appointment) => ["pending", "confirmed"].includes(appointment.status));
  const history = myAppointments.filter((appointment) => ["completed", "cancelled", "no-show"].includes(appointment.status));
  const list = tab === "upcoming" ? upcoming : history;

  const handleCancel = (id: string) => {
    updateAppointment(id, { status: "cancelled" });
    toast({ title: "Appointment cancelled" });
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Visit Timeline</div>
        <h1 className="hero-title mt-4">My appointments</h1>
        <p className="hero-copy mt-3">See upcoming visits and past appointment outcomes in a layout with clearer hierarchy.</p>
      </section>

      <div className="flex flex-wrap gap-3" data-reveal>
        <Button variant={tab === "upcoming" ? "default" : "outline"} onClick={() => setTab("upcoming")}>
          Upcoming ({upcoming.length})
        </Button>
        <Button variant={tab === "history" ? "default" : "outline"} onClick={() => setTab("history")}>
          History ({history.length})
        </Button>
      </div>

      <div className="space-y-4" data-stagger>
        {list.map((appointment) => (
          <Card key={appointment.id} className="surface-card" data-stagger-item>
            <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-white">{appointment.doctorName}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {appointment.specialty} • {appointment.date} at {appointment.time}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={appointment.status} />
                {appointment.followUpRequired && (
                  <Badge className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.12] px-3 py-1 text-xs text-cyan-100">
                    Follow-up
                  </Badge>
                )}
                {tab === "upcoming" && (
                  <Button variant="ghost" size="icon" onClick={() => handleCancel(appointment.id)}>
                    <X className="h-4 w-4 text-rose-200" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && <div className="surface-card p-8 text-center text-slate-400">No {tab} appointments found.</div>}
      </div>
    </div>
  );
};

export const PatientPharmacy: React.FC = () => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const { user } = useAuth();
  const { medicines, doctors, prescriptionRequests, updateMedicine, addPrescriptionRequest } = useHospital();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"takeaway" | "delivery">("takeaway");
  const [deliveryDetails, setDeliveryDetails] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [cart, setCart] = useState<Array<{ medicineId: string; name: string; price: number; qty: number }>>([]);
  const available = medicines.filter((medicine) => medicine.prescriptionRequired && medicine.name.toLowerCase().includes(search.toLowerCase()));

  const getMedicineStatusByStock = (stock: number): "in-stock" | "restocking" | "out-of-stock" => {
    if (stock <= 0) return "out-of-stock";
    if (stock < 20) return "restocking";
    return "in-stock";
  };

  const handleBuyMedicine = (medicineId: string) => {
    const selected = medicines.find((medicine) => medicine.id === medicineId);

    if (!selected) {
      toast({ title: "Medicine not found", variant: "destructive" });
      return;
    }

    if (selected.stock <= 0 || selected.status === "out-of-stock") {
      toast({ title: `${selected.name} is out of stock`, variant: "destructive" });
      return;
    }

    const nextStock = selected.stock - 1;
    const nextStatus = getMedicineStatusByStock(nextStock);

    updateMedicine(selected.id, { stock: nextStock, status: nextStatus });
    setCart((current) => {
      const existing = current.find((item) => item.medicineId === selected.id);
      if (existing) {
        return current.map((item) => (item.medicineId === selected.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...current, { medicineId: selected.id, name: selected.name, price: selected.price, qty: 1 }];
    });

    toast({ title: "Added to cart", description: `${selected.name} added successfully` });
  };

  const handleRemoveFromCart = (medicineId: string) => {
    const cartItem = cart.find((item) => item.medicineId === medicineId);
    if (!cartItem) return;

    const medicine = medicines.find((entry) => entry.id === medicineId);
    if (medicine) {
      const restoredStock = medicine.stock + cartItem.qty;
      updateMedicine(medicineId, {
        stock: restoredStock,
        status: getMedicineStatusByStock(restoredStock),
      });
    }

    setCart((current) => current.filter((item) => item.medicineId !== medicineId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const gst = subTotal * 0.18;
  const cgst = gst / 2;
  const sgst = gst / 2;
  const total = subTotal + gst;
  const myRequests = prescriptionRequests.filter((request) => request.patientId === user?.id);
  const latestRequests = myRequests.slice(0, 3);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({ title: "Your cart is empty", variant: "destructive" });
      return;
    }
    setCheckoutOpen(true);
  };

  const handlePlaceOrder = async () => {
    if (!selectedDoctorId) {
      toast({ title: "Doctor selection is required", description: "Choose the prescribing doctor to proceed", variant: "destructive" });
      return;
    }

    const selectedDoctor = doctors.find((doctor) => doctor.id === selectedDoctorId);

    if (!selectedDoctor) {
      toast({ title: "Doctor not found", variant: "destructive" });
      return;
    }

    if (fulfillmentType === "delivery") {
      const requiredFields = [
        deliveryDetails.fullName,
        deliveryDetails.phone,
        deliveryDetails.addressLine1,
        deliveryDetails.city,
        deliveryDetails.state,
        deliveryDetails.pincode,
      ];

      if (requiredFields.some((value) => !value.trim())) {
        toast({ title: "Please complete delivery details", variant: "destructive" });
        return;
      }
    }

    try {
      await addPrescriptionRequest({
        id: `rx-${Date.now()}`,
        patientId: user?.id || "unknown-patient",
        patientName: user?.name || "Unknown Patient",
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        items: cart.map((item) => ({
          medicineId: item.medicineId,
          name: item.name,
          price: item.price,
          qty: item.qty,
        })),
        fulfillmentType,
        deliveryDetails: fulfillmentType === "delivery" ? { ...deliveryDetails } : undefined,
        subTotal,
        cgst,
        sgst,
        total,
        status: "pending",
        createdAt: new Date().toISOString(),
      });

      toast({
        title: "Order placed successfully",
        description: `${fulfillmentType === "delivery" ? "Delivery order" : "Takeaway order"} submitted for doctor approval. Total bill: Rs. ${total.toFixed(2)}`,
      });

      setCart([]);
      setShowCart(false);
      setCheckoutOpen(false);
      setSelectedDoctorId("");
      setFulfillmentType("takeaway");
      setDeliveryDetails({
        fullName: "",
        phone: "",
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        pincode: "",
      });
    } catch {
      toast({ title: "Unable to place order", variant: "destructive" });
    }
  };

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">Prescription Pharmacy</div>
        <h1 className="hero-title mt-4">Order medicines with more confidence</h1>
        <p className="hero-copy mt-3">Browse prescribed inventory, review your cart, and submit for doctor approval from a more polished purchase flow.</p>
      </section>

      <Card className="surface-card" data-reveal>
        <CardContent className="flex flex-col gap-3 p-5 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input placeholder="Search medicines..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-11" />
          </div>
          <Button variant="outline" onClick={() => setShowCart((current) => !current)}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            {showCart ? "Hide Cart" : "View Cart"} ({cartCount})
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3" data-stagger>
        <StatCard title="Pending Requests" value={myRequests.filter((request) => request.status === "pending").length} subtitle="awaiting doctor review" />
        <StatCard title="Approved" value={myRequests.filter((request) => request.status === "approved").length} subtitle="ready to fulfill" />
        <StatCard title="Rejected" value={myRequests.filter((request) => request.status === "rejected").length} subtitle="requests declined" />
      </div>

      <Card className="surface-card" data-reveal>
        <CardHeader>
          <CardTitle className="section-heading">Request status</CardTitle>
          <p className="subtle-copy">Track the latest prescription requests you have submitted for review.</p>
        </CardHeader>
        <CardContent className="space-y-3" data-stagger>
          {latestRequests.length === 0 && (
            <div className="rounded-[22px] border border-white/[0.08] bg-white/[0.04] p-6 text-sm text-slate-400">
              No prescription requests submitted yet.
            </div>
          )}
          {latestRequests.map((request) => (
            <div
              key={request.id}
              className="flex flex-col gap-4 rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4 md:flex-row md:items-center md:justify-between"
              data-stagger-item
            >
              <div>
                <div className="font-semibold text-white">{request.doctorName}</div>
                <div className="mt-1 text-sm text-slate-400">
                  {request.items.map((item) => `${item.name} x${item.qty}`).join(", ")}
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  {request.fulfillmentType} • Submitted {new Date(request.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-sm font-semibold text-white">Rs. {request.total.toFixed(2)}</div>
                <StatusBadge status={request.status} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {showCart && (
        <Card className="surface-card" data-reveal>
          <CardHeader>
            <CardTitle className="section-heading">Your cart</CardTitle>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <div className="rounded-[22px] border border-white/[0.08] bg-white/[0.04] p-6 text-sm text-slate-400">No medicines added yet.</div>
            ) : (
              <>
                <div className="space-y-3" data-stagger>
                  {cart.map((item) => (
                    <div
                      key={item.medicineId}
                      className="flex items-center justify-between rounded-[22px] border border-white/[0.08] bg-white/[0.04] px-4 py-4"
                      data-stagger-item
                    >
                      <div>
                        <div className="font-semibold text-white">{item.name}</div>
                        <div className="mt-1 text-sm text-slate-400">
                          Rs. {item.price.toFixed(2)} x {item.qty}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="font-semibold text-white">Rs. {(item.price * item.qty).toFixed(2)}</div>
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveFromCart(item.medicineId)}>
                          <Trash2 className="h-4 w-4 text-rose-200" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-2 rounded-[22px] border border-white/[0.08] bg-white/[0.04] p-4 text-sm">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Sub Total</span>
                    <span>Rs. {subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>CGST (9%)</span>
                    <span>Rs. {cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400">
                    <span>SGST (9%)</span>
                    <span>Rs. {sgst.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3 font-semibold text-white">
                    <span>Total</span>
                    <span>Rs. {total.toFixed(2)}</span>
                  </div>
                  <Button className="mt-3 w-full" onClick={handleCheckout}>
                    Checkout
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Checkout</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-slate-300">Prescribing Doctor</p>
              <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Choose doctor" />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <p className="text-sm text-slate-300">Select fulfillment option</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <Button type="button" variant={fulfillmentType === "takeaway" ? "default" : "outline"} onClick={() => setFulfillmentType("takeaway")}>
                  Takeaway
                </Button>
                <Button type="button" variant={fulfillmentType === "delivery" ? "default" : "outline"} onClick={() => setFulfillmentType("delivery")}>
                  Delivery
                </Button>
              </div>
            </div>
            {fulfillmentType === "delivery" && (
              <div className="grid gap-3">
                <Input placeholder="Full Name" value={deliveryDetails.fullName} onChange={(event) => setDeliveryDetails((current) => ({ ...current, fullName: event.target.value }))} />
                <Input placeholder="Phone Number" value={deliveryDetails.phone} onChange={(event) => setDeliveryDetails((current) => ({ ...current, phone: event.target.value }))} />
                <Input placeholder="Address Line 1" value={deliveryDetails.addressLine1} onChange={(event) => setDeliveryDetails((current) => ({ ...current, addressLine1: event.target.value }))} />
                <Input placeholder="Address Line 2 (optional)" value={deliveryDetails.addressLine2} onChange={(event) => setDeliveryDetails((current) => ({ ...current, addressLine2: event.target.value }))} />
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input placeholder="City" value={deliveryDetails.city} onChange={(event) => setDeliveryDetails((current) => ({ ...current, city: event.target.value }))} />
                  <Input placeholder="State" value={deliveryDetails.state} onChange={(event) => setDeliveryDetails((current) => ({ ...current, state: event.target.value }))} />
                  <Input placeholder="Pincode" value={deliveryDetails.pincode} onChange={(event) => setDeliveryDetails((current) => ({ ...current, pincode: event.target.value }))} />
                </div>
              </div>
            )}
            <div className="rounded-[22px] border border-white/[0.08] bg-white/[0.04] p-4 text-sm text-slate-300">
              Total payable: <span className="font-semibold text-white">Rs. {total.toFixed(2)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void handlePlaceOrder()}>Place Order</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-4" data-stagger>
        {available.map((medicine) => (
          <Card key={medicine.id} className="surface-card" data-stagger-item>
            <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
                  <Pill className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-white">{medicine.name}</div>
                  <div className="mt-1 text-sm text-slate-400">
                    {medicine.category} • Rs. {medicine.price.toFixed(2)} • Stock {medicine.stock}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={medicine.status} />
                <Button size="sm" onClick={() => handleBuyMedicine(medicine.id)} disabled={medicine.status === "out-of-stock" || medicine.stock <= 0}>
                  Buy
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
