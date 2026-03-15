import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useHospital } from '@/contexts/HospitalContext';
import { specialties } from '@/data/mockData';
import { Users, Stethoscope, Calendar, TrendingUp, Star, Plus, Edit, Trash2, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AdminDashboard: React.FC = () => {
  const { appointments, doctors, medicines } = useHospital();
  const totalDoctors = doctors.length;
  const todayAppointments = appointments.filter(a => a.date === '2026-02-25').length;
  const activeDoctors = doctors.filter(d => d.isActive).length;

  const specialtyStats = specialties.map(s => ({
    name: s,
    doctors: doctors.filter(d => d.specialty === s).length,
    appointments: appointments.filter(a => a.specialty === s).length,
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Admin Dashboard</h1>
      <p className="text-sm text-muted-foreground mb-6">System overview and management</p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 animate-slide-up">
        <QuickStat icon={Users} label="Total Patients" value={2} />
        <QuickStat icon={Stethoscope} label="Active Doctors" value={`${activeDoctors}/${totalDoctors}`} />
        <QuickStat icon={Calendar} label="Today's Appts" value={todayAppointments} />
        <QuickStat icon={TrendingUp} label="Total Appts" value={appointments.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Specialty Overview</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {specialtyStats.map(s => (
                <div key={s.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <span className="text-sm">{s.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">{s.doctors} doctors</span>
                    <span className="text-xs text-muted-foreground">{s.appointments} appts</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Recent Appointments</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {appointments.slice(0, 6).map(apt => (
                <div key={apt.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <div className="text-sm font-medium">{apt.patientName}</div>
                    <div className="text-xs text-muted-foreground">{apt.doctorName} · {apt.date}</div>
                  </div>
                  <Badge variant={
                    apt.status === 'confirmed' ? 'default' : apt.status === 'pending' ? 'outline' :
                    apt.status === 'completed' ? 'secondary' : 'destructive'
                  } className="text-xs">{apt.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 animate-slide-up">
        <CardHeader className="pb-3"><CardTitle className="text-base">Doctor Performance</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {doctors.slice(0, 8).map(doc => (
              <div key={doc.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <img src={doc.avatar} alt={doc.name} className="w-8 h-8 rounded-full bg-muted" />
                  <div>
                    <div className="text-sm font-medium">{doc.name}</div>
                    <div className="text-xs text-muted-foreground">{doc.specialty}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                    <span className="text-sm">{doc.rating}</span>
                  </div>
                  <Badge variant={doc.status === 'available' ? 'default' : doc.status === 'busy' ? 'secondary' : 'outline'} className="text-xs">{doc.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const QuickStat: React.FC<{ icon: React.ElementType; label: string; value: string | number }> = ({ icon: Icon, label, value }) => (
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

export default AdminDashboard;

export const AdminDoctors: React.FC = () => {
  const { toast } = useToast();
  const { doctors, updateDoctor, removeDoctor } = useHospital();
  const [search, setSearch] = useState('');

  const filtered = doctors.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));

  const handleToggleActive = (id: string, current: boolean) => {
    updateDoctor(id, { isActive: !current });
    toast({ title: current ? 'Doctor deactivated' : 'Doctor activated' });
  };

  const handleRemove = (id: string) => {
    const doc = doctors.find(d => d.id === id);
    removeDoctor(id);
    toast({ title: 'Doctor removed', description: doc?.name });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Manage Doctors</h1>
          <p className="text-sm text-muted-foreground mt-1">Add, edit, or deactivate doctors</p>
        </div>
      </div>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>
      <div className="space-y-3">
        {filtered.map(doc => (
          <Card key={doc.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={doc.avatar} alt={doc.name} className="w-10 h-10 rounded-full bg-muted" />
                <div>
                  <div className="font-medium text-sm">{doc.name}</div>
                  <div className="text-xs text-muted-foreground">{doc.specialty} · {doc.experience} yrs</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 mr-2">
                  <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                  <span className="text-sm">{doc.rating}</span>
                </div>
                <Button size="sm" variant={doc.isActive ? 'outline' : 'default'} onClick={() => handleToggleActive(doc.id, doc.isActive)}>
                  {doc.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleRemove(doc.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminAppointments: React.FC = () => {
  const { appointments } = useHospital();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">All Appointments</h1>
      <p className="text-sm text-muted-foreground mb-6">Monitor system-wide appointments</p>
      <div className="space-y-3">
        {appointments.map(apt => (
          <Card key={apt.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{apt.patientName} → {apt.doctorName}</div>
                <div className="text-xs text-muted-foreground">{apt.specialty} · {apt.date} at {apt.time}</div>
              </div>
              <Badge variant={
                apt.status === 'confirmed' ? 'default' : apt.status === 'pending' ? 'outline' :
                apt.status === 'completed' ? 'secondary' : 'destructive'
              }>{apt.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminPharmacy: React.FC = () => {
  const { medicines } = useHospital();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Pharmacy Overview</h1>
      <p className="text-sm text-muted-foreground mb-6">Monitor pharmacy inventory</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-foreground">{medicines.filter(m => m.status === 'in-stock').length}</div><div className="text-xs text-muted-foreground">In Stock</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-warning">{medicines.filter(m => m.status === 'restocking').length}</div><div className="text-xs text-muted-foreground">Restocking</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-destructive">{medicines.filter(m => m.status === 'out-of-stock').length}</div><div className="text-xs text-muted-foreground">Out of Stock</div></CardContent></Card>
      </div>
      <div className="space-y-3">
        {medicines.map(med => (
          <Card key={med.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div><div className="font-medium text-sm">{med.name}</div><div className="text-xs text-muted-foreground">{med.category} · Stock: {med.stock}</div></div>
              <Badge variant={med.status === 'in-stock' ? 'default' : med.status === 'restocking' ? 'secondary' : 'destructive'}>{med.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AdminAnalytics: React.FC = () => {
  const { appointments, doctors } = useHospital();
  const confirmed = appointments.filter(a => a.status === 'confirmed').length;
  const completed = appointments.filter(a => a.status === 'completed').length;
  const noShows = appointments.filter(a => a.status === 'no-show').length;
  const pending = appointments.filter(a => a.status === 'pending').length;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Analytics</h1>
      <p className="text-sm text-muted-foreground mb-6">System performance metrics</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 animate-slide-up">
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-primary">{confirmed}</div><div className="text-xs text-muted-foreground">Confirmed</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-accent">{completed}</div><div className="text-xs text-muted-foreground">Completed</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-warning">{pending}</div><div className="text-xs text-muted-foreground">Pending</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-2xl font-bold text-destructive">{noShows}</div><div className="text-xs text-muted-foreground">No-shows</div></CardContent></Card>
      </div>
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Top Rated Doctors</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...doctors].sort((a, b) => b.rating - a.rating).slice(0, 5).map((doc, i) => (
              <div key={doc.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-mono text-muted-foreground w-6">#{i + 1}</span>
                  <img src={doc.avatar} alt={doc.name} className="w-8 h-8 rounded-full bg-muted" />
                  <div><div className="text-sm font-medium">{doc.name}</div><div className="text-xs text-muted-foreground">{doc.specialty}</div></div>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                  <span className="text-sm font-medium">{doc.rating}</span>
                  <span className="text-xs text-muted-foreground">({doc.totalRatings})</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
