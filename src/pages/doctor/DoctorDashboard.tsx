import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useHospital } from '@/contexts/HospitalContext';
import { Calendar, CheckCircle, XCircle, Clock, AlertTriangle, User, Flag, Pill } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Doctor } from '@/data/mockData';

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { appointments, doctors, prescriptionRequests, updateAppointment, updateDoctor, updatePrescriptionRequest } = useHospital();
  const doctor = doctors.find(d => d.userId === user?.id);
  const myAppointments = appointments.filter(a => a.doctorId === doctor?.id);
  const today = myAppointments.filter(a => a.date === '2026-02-25');
  const pending = myAppointments.filter(a => a.status === 'pending');
  const confirmed = myAppointments.filter(a => a.status === 'confirmed');
  const pendingPrescriptionRequests = prescriptionRequests.filter(request => request.status === 'pending');

  const handleConfirm = (id: string) => {
    updateAppointment(id, { status: 'confirmed' });
    toast({ title: 'Appointment confirmed' });
  };

  const handleDecline = (id: string) => {
    updateAppointment(id, { status: 'cancelled' });
    toast({ title: 'Appointment declined' });
  };

  const handleNoShow = (id: string) => {
    updateAppointment(id, { status: 'no-show' });
    toast({ title: 'Marked as no-show' });
  };

  const handleFollowUp = (id: string, current: boolean) => {
    updateAppointment(id, { followUpRequired: !current });
    toast({ title: current ? 'Follow-up removed' : 'Follow-up flagged' });
  };

  const handleComplete = (id: string) => {
    updateAppointment(id, { status: 'completed' });
    toast({ title: 'Appointment completed' });
  };

  const handleStatusChange = (status: Doctor['status']) => {
    if (doctor) {
      updateDoctor(doctor.id, { status });
      toast({ title: `Status updated to ${status}` });
    }
  };

  const handlePrescriptionDecision = (id: string, status: 'approved' | 'rejected') => {
    updatePrescriptionRequest(id, { status });
    toast({ title: `Prescription request ${status}` });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{doctor?.name || 'Doctor Dashboard'}</h1>
          <p className="text-sm text-muted-foreground mt-1">{doctor?.specialty}</p>
        </div>
        <Select defaultValue={doctor?.status || 'available'} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="busy">Busy</SelectItem>
            <SelectItem value="on-leave">On Leave</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6 animate-slide-up">
        <StatCard icon={Calendar} label="Today" value={today.length} />
        <StatCard icon={Clock} label="Pending" value={pending.length} />
        <StatCard icon={CheckCircle} label="Confirmed" value={confirmed.length} />
        <StatCard icon={AlertTriangle} label="No-shows" value={myAppointments.filter(a => a.status === 'no-show').length} />
        <StatCard icon={Pill} label="Rx Requests" value={pendingPrescriptionRequests.length} />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Appointment Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {myAppointments.length === 0 && <p className="text-center text-muted-foreground py-8">No appointments</p>}
            {myAppointments.map(apt => (
              <div key={apt.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors animate-slide-up">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">{apt.patientName}</div>
                    <div className="text-xs text-muted-foreground">{apt.date} at {apt.time}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={
                    apt.status === 'confirmed' ? 'default' :
                    apt.status === 'pending' ? 'outline' :
                    apt.status === 'completed' ? 'secondary' : 'destructive'
                  }>
                    {apt.status}
                  </Badge>
                  {apt.followUpRequired && <Badge variant="outline" className="text-warning border-warning text-xs">Follow-up</Badge>}
                  {apt.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => handleConfirm(apt.id)}>
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleDecline(apt.id)}>
                        <XCircle className="w-3.5 h-3.5 mr-1" /> Decline
                      </Button>
                    </>
                  )}
                  {apt.status === 'confirmed' && (
                    <>
                      <Button size="sm" onClick={() => handleComplete(apt.id)}>
                        <CheckCircle className="w-3.5 h-3.5 mr-1" /> Complete
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleNoShow(apt.id)}>No-show</Button>
                    </>
                  )}
                  {(apt.status === 'completed' || apt.status === 'confirmed') && (
                    <Button size="sm" variant="ghost" onClick={() => handleFollowUp(apt.id, !!apt.followUpRequired)} title="Toggle follow-up">
                      <Flag className={`w-3.5 h-3.5 ${apt.followUpRequired ? 'text-warning fill-warning' : 'text-muted-foreground'}`} />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Prescription Order Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {pendingPrescriptionRequests.length === 0 && <p className="text-center text-muted-foreground py-8">No pending prescription requests</p>}
            {pendingPrescriptionRequests.map(request => (
              <div key={request.id} className="p-3 rounded-lg bg-muted/50 animate-slide-up">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{request.patientName}</div>
                    <div className="text-xs text-muted-foreground">Doctor ID: {request.doctorIdNumber} · {request.fulfillmentType === 'delivery' ? 'Home Delivery' : 'Takeaway'}</div>
                  </div>
                  <Badge variant="outline">pending</Badge>
                </div>

                <div className="mt-2 text-xs text-muted-foreground">
                  {request.items.map(item => `${item.name} × ${item.qty}`).join(', ')}
                </div>

                <div className="mt-2 text-sm font-medium">Total: ₹{request.total.toFixed(2)}</div>

                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => handlePrescriptionDecision(request.id, 'approved')}>
                    <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handlePrescriptionDecision(request.id, 'rejected')}>
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                  </Button>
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

export default DoctorDashboard;

export const DoctorSchedule: React.FC = () => {
  const { user } = useAuth();
  const { appointments, doctors } = useHospital();
  const doctor = doctors.find(d => d.userId === user?.id);
  const myAppointments = appointments.filter(a => a.doctorId === doctor?.id && ['confirmed', 'pending'].includes(a.status));

  const grouped = myAppointments.reduce<Record<string, typeof myAppointments>>((acc, apt) => {
    if (!acc[apt.date]) acc[apt.date] = [];
    acc[apt.date].push(apt);
    return acc;
  }, {});

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Schedule</h1>
      <p className="text-sm text-muted-foreground mb-6">Your upcoming appointments</p>

      {Object.entries(grouped).sort().map(([date, apts]) => (
        <div key={date} className="mb-6 animate-slide-up">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">{date}</h3>
          <div className="space-y-2">
            {apts.sort((a, b) => a.time.localeCompare(b.time)).map(apt => (
              <Card key={apt.id}>
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-mono font-medium text-primary">{apt.time}</div>
                    <div>
                      <div className="text-sm font-medium">{apt.patientName}</div>
                      <div className="text-xs text-muted-foreground">{apt.specialty}</div>
                    </div>
                  </div>
                  <Badge variant={apt.status === 'confirmed' ? 'default' : 'outline'}>{apt.status}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
      {Object.keys(grouped).length === 0 && <p className="text-center text-muted-foreground py-8">No scheduled appointments</p>}
    </div>
  );
};

export const DoctorAppointments: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { appointments, doctors, updateAppointment } = useHospital();
  const doctor = doctors.find(d => d.userId === user?.id);
  const myAppointments = appointments.filter(a => a.doctorId === doctor?.id);

  const handleConfirm = (id: string) => {
    updateAppointment(id, { status: 'confirmed' });
    toast({ title: 'Confirmed' });
  };
  const handleDecline = (id: string) => {
    updateAppointment(id, { status: 'cancelled' });
    toast({ title: 'Declined' });
  };
  const handleNoShow = (id: string) => {
    updateAppointment(id, { status: 'no-show' });
    toast({ title: 'Flagged as no-show' });
  };
  const handleComplete = (id: string) => {
    updateAppointment(id, { status: 'completed' });
    toast({ title: 'Completed' });
  };
  const handleFollowUp = (id: string, current: boolean) => {
    updateAppointment(id, { followUpRequired: !current });
    toast({ title: current ? 'Follow-up removed' : 'Follow-up required' });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">All Appointments</h1>
      <p className="text-sm text-muted-foreground mb-6">Manage your appointment requests</p>
      <div className="space-y-3">
        {myAppointments.map(apt => (
          <Card key={apt.id} className="animate-slide-up">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-sm">{apt.patientName}</div>
                <div className="text-xs text-muted-foreground">{apt.date} · {apt.time}</div>
              </div>
              <div className="flex items-center gap-2">
                {apt.followUpRequired && <Badge variant="outline" className="text-warning border-warning text-xs">Follow-up</Badge>}
                <Badge variant={
                  apt.status === 'confirmed' ? 'default' :
                  apt.status === 'pending' ? 'outline' :
                  apt.status === 'no-show' ? 'destructive' : 'secondary'
                }>{apt.status}</Badge>
                {apt.status === 'pending' && (
                  <>
                    <Button size="sm" onClick={() => handleConfirm(apt.id)}>Confirm</Button>
                    <Button size="sm" variant="outline" onClick={() => handleDecline(apt.id)}>Decline</Button>
                  </>
                )}
                {apt.status === 'confirmed' && (
                  <>
                    <Button size="sm" onClick={() => handleComplete(apt.id)}>Complete</Button>
                    <Button size="sm" variant="outline" onClick={() => handleNoShow(apt.id)}>No-show</Button>
                  </>
                )}
                {(apt.status === 'completed' || apt.status === 'confirmed') && (
                  <Button size="sm" variant="ghost" onClick={() => handleFollowUp(apt.id, !!apt.followUpRequired)}>
                    <Flag className={`w-3.5 h-3.5 ${apt.followUpRequired ? 'text-warning fill-warning' : ''}`} />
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
