import React, { useState } from 'react';
import { useHospital } from '@/contexts/HospitalContext';
import { useAuth } from '@/contexts/AuthContext';
import { specialties, timeSlots } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Search, Star, User, X, Pill, ShoppingCart, Trash2 } from 'lucide-react';

const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { appointments, doctors } = useHospital();
  const myAppointments = appointments.filter(a => a.patientId === user?.id);
  const upcoming = myAppointments.filter(a => ['pending', 'confirmed'].includes(a.status));
  const completed = myAppointments.filter(a => a.status === 'completed');

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Welcome, {user?.name?.split(' ')[0]}</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your appointments and health</p>
      </div>
      <div className="space-y-6 animate-slide-up">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Upcoming" value={upcoming.length} subtitle="appointments" />
          <StatCard title="Completed" value={completed.length} subtitle="visits" />
          <StatCard title="Available Doctors" value={doctors.filter(d => d.status === 'available').length} subtitle="online now" />
        </div>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Upcoming Appointments</CardTitle></CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No upcoming appointments</p>
            ) : (
              <div className="space-y-3">
                {upcoming.slice(0, 3).map(apt => (
                  <div key={apt.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-medium">{apt.doctorName}</div>
                        <div className="text-xs text-muted-foreground">{apt.specialty}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{apt.date}</div>
                      <div className="text-xs text-muted-foreground">{apt.time}</div>
                    </div>
                    <Badge variant={apt.status === 'confirmed' ? 'default' : 'secondary'}>{apt.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: number; subtitle: string }> = ({ title, value, subtitle }) => (
  <Card className="hover:shadow-md transition-shadow">
    <CardContent className="p-5">
      <div className="text-sm text-muted-foreground">{title}</div>
      <div className="text-3xl font-bold mt-1 text-primary">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>
    </CardContent>
  </Card>
);

export default PatientDashboard;

export const PatientDoctors: React.FC = () => {
  const { user } = useAuth();
  const { doctors, addAppointment } = useHospital();
  const minBookingDate = new Date().toISOString().split('T')[0];
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('all');
  const [bookingDoctor, setBookingDoctor] = useState<typeof doctors[0] | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const { toast } = useToast();

  const filtered = doctors.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase());
    const matchSpec = specialty === 'all' || d.specialty === specialty;
    return matchSearch && matchSpec && d.isActive;
  });

  const handleBook = () => {
    if (!bookingDate || !bookingTime || !bookingDoctor || !user) {
      toast({ title: 'Please select date and time', variant: 'destructive' });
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
      status: 'pending',
    });
    toast({ title: 'Appointment Booked!', description: `With ${bookingDoctor.name} on ${bookingDate} at ${bookingTime}` });
    setBookingDoctor(null);
    setBookingDate('');
    setBookingTime('');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Find a Doctor</h1>
      <p className="text-sm text-muted-foreground mb-6">Search by name or specialty</p>
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={specialty} onValueChange={setSpecialty}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Specialty" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Specialties</SelectItem>
            {specialties.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(doc => (
          <Card key={doc.id} className="hover:shadow-md transition-all duration-200 animate-slide-up">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <img src={doc.avatar} alt={doc.name} className="w-12 h-12 rounded-full bg-muted" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{doc.name}</h3>
                    <Badge variant={doc.status === 'available' ? 'default' : 'secondary'} className="text-xs">{doc.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{doc.specialty} · {doc.experience} yrs exp</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                    <span className="text-xs font-medium">{doc.rating}</span>
                    <span className="text-xs text-muted-foreground">({doc.totalRatings})</span>
                  </div>
                  <Button size="sm" className="mt-3" disabled={doc.status !== 'available'} onClick={() => setBookingDoctor(doc)}>Book Appointment</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={!!bookingDoctor} onOpenChange={() => setBookingDoctor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Book Appointment with {bookingDoctor?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><label className="text-sm font-medium">Date</label><Input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} min={minBookingDate} className="mt-1" /></div>
            <div><label className="text-sm font-medium">Time</label>
              <Select value={bookingTime} onValueChange={setBookingTime}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select time" /></SelectTrigger>
                <SelectContent>{timeSlots.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingDoctor(null)}>Cancel</Button>
            <Button onClick={handleBook}>Confirm Booking</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const PatientAppointments: React.FC = () => {
  const { user } = useAuth();
  const { appointments, updateAppointment } = useHospital();
  const myAppointments = appointments.filter(a => a.patientId === user?.id);
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming');
  const { toast } = useToast();

  const upcoming = myAppointments.filter(a => ['pending', 'confirmed'].includes(a.status));
  const history = myAppointments.filter(a => ['completed', 'cancelled', 'no-show'].includes(a.status));

  const handleCancel = (id: string) => {
    updateAppointment(id, { status: 'cancelled' });
    toast({ title: 'Appointment cancelled' });
  };

  const list = tab === 'upcoming' ? upcoming : history;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">My Appointments</h1>
      <p className="text-sm text-muted-foreground mb-6">View and manage your appointments</p>
      <div className="flex gap-2 mb-4">
        <Button variant={tab === 'upcoming' ? 'default' : 'outline'} size="sm" onClick={() => setTab('upcoming')}>Upcoming ({upcoming.length})</Button>
        <Button variant={tab === 'history' ? 'default' : 'outline'} size="sm" onClick={() => setTab('history')}>History ({history.length})</Button>
      </div>
      <div className="space-y-3">
        {list.map(apt => (
          <Card key={apt.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium text-sm">{apt.doctorName}</div>
                  <div className="text-xs text-muted-foreground">{apt.specialty} · {apt.date} at {apt.time}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={
                  apt.status === 'confirmed' ? 'default' :
                  apt.status === 'completed' ? 'secondary' :
                  apt.status === 'no-show' ? 'destructive' : 'outline'
                }>{apt.status}</Badge>
                {apt.followUpRequired && <Badge variant="outline" className="text-warning border-warning">Follow-up</Badge>}
                {tab === 'upcoming' && (
                  <Button variant="ghost" size="sm" onClick={() => handleCancel(apt.id)}><X className="w-4 h-4" /></Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {list.length === 0 && <p className="text-center text-muted-foreground py-8">No appointments found</p>}
      </div>
    </div>
  );
};

export const PatientPharmacy: React.FC = () => {
  const { user } = useAuth();
  const { medicines, updateMedicine, addPrescriptionRequest } = useHospital();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [doctorIdNumber, setDoctorIdNumber] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'takeaway' | 'delivery'>('takeaway');
  const [deliveryDetails, setDeliveryDetails] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [cart, setCart] = useState<Array<{ medicineId: string; name: string; price: number; qty: number }>>([]);
  const available = medicines.filter(m => m.prescriptionRequired && m.name.toLowerCase().includes(search.toLowerCase()));

  const getMedicineStatusByStock = (stock: number): 'in-stock' | 'restocking' | 'out-of-stock' => {
    if (stock <= 0) return 'out-of-stock';
    if (stock < 20) return 'restocking';
    return 'in-stock';
  };

  const handleBuyMedicine = (medicineId: string) => {
    const selected = medicines.find(med => med.id === medicineId);

    if (!selected) {
      toast({ title: 'Medicine not found', variant: 'destructive' });
      return;
    }

    if (selected.stock <= 0 || selected.status === 'out-of-stock') {
      toast({ title: `${selected.name} is out of stock`, variant: 'destructive' });
      return;
    }

    const nextStock = selected.stock - 1;
    const nextStatus = getMedicineStatusByStock(nextStock);

    updateMedicine(selected.id, {
      stock: nextStock,
      status: nextStatus,
    });

    setCart(prev => {
      const existing = prev.find(item => item.medicineId === selected.id);
      if (existing) {
        return prev.map(item => item.medicineId === selected.id ? { ...item, qty: item.qty + 1 } : item);
      }

      return [...prev, { medicineId: selected.id, name: selected.name, price: selected.price, qty: 1 }];
    });

    toast({
      title: 'Added to cart',
      description: `${selected.name} added successfully`,
    });
  };

  const handleRemoveFromCart = (medicineId: string) => {
    const cartItem = cart.find(item => item.medicineId === medicineId);
    if (!cartItem) return;

    const medicine = medicines.find(med => med.id === medicineId);
    if (medicine) {
      const restoredStock = medicine.stock + cartItem.qty;
      updateMedicine(medicineId, {
        stock: restoredStock,
        status: getMedicineStatusByStock(restoredStock),
      });
    }

    setCart(prev => prev.filter(item => item.medicineId !== medicineId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const gst = subTotal * 0.18;
  const cgst = gst / 2;
  const sgst = gst / 2;
  const total = subTotal + gst;

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast({ title: 'Your cart is empty', variant: 'destructive' });
      return;
    }

    setCheckoutOpen(true);
  };

  const handlePlaceOrder = () => {
    if (doctorIdNumber.trim() !== '1234') {
      toast({ title: 'Invalid doctor ID number', description: 'Use valid prescription doctor ID to proceed', variant: 'destructive' });
      return;
    }

    if (fulfillmentType === 'delivery') {
      const requiredFields = [
        deliveryDetails.fullName,
        deliveryDetails.phone,
        deliveryDetails.addressLine1,
        deliveryDetails.city,
        deliveryDetails.state,
        deliveryDetails.pincode,
      ];

      const hasMissing = requiredFields.some(value => !value.trim());
      if (hasMissing) {
        toast({ title: 'Please complete delivery details', variant: 'destructive' });
        return;
      }
    }

    addPrescriptionRequest({
      id: `rx-${Date.now()}`,
      patientId: user?.id || 'unknown-patient',
      patientName: user?.name || 'Unknown Patient',
      doctorIdNumber: doctorIdNumber.trim(),
      items: cart.map(item => ({
        medicineId: item.medicineId,
        name: item.name,
        price: item.price,
        qty: item.qty,
      })),
      fulfillmentType,
      deliveryDetails: fulfillmentType === 'delivery' ? { ...deliveryDetails } : undefined,
      subTotal,
      cgst,
      sgst,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    toast({
      title: 'Order placed successfully',
      description: `${fulfillmentType === 'delivery' ? 'Delivery order' : 'Takeaway order'} submitted for doctor approval. Total bill: ₹${total.toFixed(2)}`,
    });

    setCart([]);
    setShowCart(false);
    setCheckoutOpen(false);
    setDoctorIdNumber('');
    setFulfillmentType('takeaway');
    setDeliveryDetails({
      fullName: '',
      phone: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
    });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Pharmacy</h1>
      <p className="text-sm text-muted-foreground mb-6">View prescribed medicine availability</p>
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search medicines..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Button variant="outline" onClick={() => setShowCart(prev => !prev)}>
          <ShoppingCart className="w-4 h-4 mr-2" />
          {showCart ? 'Hide Cart' : 'View Cart'} ({cartCount})
        </Button>
      </div>

      {showCart && (
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your Cart</CardTitle>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground">No medicines added yet.</p>
            ) : (
              <>
                <div className="space-y-3 mb-4">
                  {cart.map(item => (
                    <div key={item.medicineId} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div>
                        <div className="text-sm font-medium">{item.name}</div>
                        <div className="text-xs text-muted-foreground">₹{item.price.toFixed(2)} × {item.qty}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-semibold">₹{(item.price * item.qty).toFixed(2)}</div>
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveFromCart(item.medicineId)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Sub Total</span>
                    <span>₹{subTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">CGST (9%)</span>
                    <span>₹{cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">SGST (9%)</span>
                    <span>₹{sgst.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between font-semibold text-base pt-1 border-t">
                    <span>Total (incl. 18% GST)</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                  <Button className="w-full mt-3" onClick={handleCheckout}>
                    Checkout
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Checkout</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Prescription Doctor ID</p>
              <Input
                placeholder="Enter Doctor ID (e.g. 1234)"
                value={doctorIdNumber}
                onChange={e => setDoctorIdNumber(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">Doctor approval is required to process the order.</p>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Select fulfillment option</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={fulfillmentType === 'takeaway' ? 'default' : 'outline'}
                  onClick={() => setFulfillmentType('takeaway')}
                >
                  Takeaway from Hospital
                </Button>
                <Button
                  type="button"
                  variant={fulfillmentType === 'delivery' ? 'default' : 'outline'}
                  onClick={() => setFulfillmentType('delivery')}
                >
                  Home Delivery
                </Button>
              </div>
            </div>

            {fulfillmentType === 'delivery' && (
              <div className="space-y-3">
                <p className="text-sm font-medium">Delivery details</p>
                <Input
                  placeholder="Full Name"
                  value={deliveryDetails.fullName}
                  onChange={e => setDeliveryDetails(prev => ({ ...prev, fullName: e.target.value }))}
                />
                <Input
                  placeholder="Phone Number"
                  value={deliveryDetails.phone}
                  onChange={e => setDeliveryDetails(prev => ({ ...prev, phone: e.target.value }))}
                />
                <Input
                  placeholder="Address Line 1"
                  value={deliveryDetails.addressLine1}
                  onChange={e => setDeliveryDetails(prev => ({ ...prev, addressLine1: e.target.value }))}
                />
                <Input
                  placeholder="Address Line 2 (optional)"
                  value={deliveryDetails.addressLine2}
                  onChange={e => setDeliveryDetails(prev => ({ ...prev, addressLine2: e.target.value }))}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Input
                    placeholder="City"
                    value={deliveryDetails.city}
                    onChange={e => setDeliveryDetails(prev => ({ ...prev, city: e.target.value }))}
                  />
                  <Input
                    placeholder="State"
                    value={deliveryDetails.state}
                    onChange={e => setDeliveryDetails(prev => ({ ...prev, state: e.target.value }))}
                  />
                  <Input
                    placeholder="Pincode"
                    value={deliveryDetails.pincode}
                    onChange={e => setDeliveryDetails(prev => ({ ...prev, pincode: e.target.value }))}
                  />
                </div>
              </div>
            )}

            <div className="rounded-md bg-muted/50 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Payable</span>
                <span className="font-semibold">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
            <Button onClick={handlePlaceOrder}>Place Order</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-3">
        {available.map(med => (
          <Card key={med.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Pill className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-medium text-sm">{med.name}</div>
                  <div className="text-xs text-muted-foreground">{med.category}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">₹{med.price.toFixed(2)} · Stock: {med.stock}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={med.status === 'in-stock' ? 'default' : med.status === 'restocking' ? 'secondary' : 'destructive'}>{med.status}</Badge>
                <Button
                  size="sm"
                  onClick={() => handleBuyMedicine(med.id)}
                  disabled={med.status === 'out-of-stock' || med.stock <= 0}
                >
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
