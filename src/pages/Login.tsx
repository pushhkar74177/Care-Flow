import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Heart, Shield, Stethoscope, Pill } from 'lucide-react';

const roleInfo = [
  { role: 'admin', label: 'Admin', email: 'admin@hospital.com', icon: Shield, desc: 'Full system control' },
  { role: 'doctor', label: 'Doctor', email: 'doctor1@hospital.com', icon: Stethoscope, desc: 'Manage appointments' },
  { role: 'patient', label: 'Patient', email: 'patient@hospital.com', icon: Heart, desc: 'Book appointments' },
  { role: 'pharmacist', label: 'Pharmacist', email: 'pharmacy@hospital.com', icon: Pill, desc: 'Manage inventory' },
];

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleQuickLogin = (roleEmail: string) => {
    const pw = roleEmail.includes('admin') ? 'admin123'
      : roleEmail.includes('pharmacy') ? 'pharm123'
      : roleEmail.includes('doctor') ? 'doctor123'
      : 'patient123';
    setEmail(roleEmail);
    setPassword(pw);
    setSelectedRole(roleEmail);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-4">
            <Heart className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">MediCare HMS</h1>
          <p className="text-sm text-muted-foreground mt-1">Hospital Management System</p>
        </div>

        <Card className="shadow-lg border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Sign In</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 mb-6">
              {roleInfo.map(({ role, label, email: rEmail, icon: Icon, desc }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleQuickLogin(rEmail)}
                  className={`p-3 rounded-lg border text-left transition-all duration-200 hover:border-primary/50 hover:bg-primary/5 ${
                    selectedRole === rEmail
                      ? 'border-primary bg-primary/5'
                      : 'border-border'
                  }`}
                >
                  <Icon className="w-4 h-4 text-primary mb-1" />
                  <div className="text-sm font-medium text-foreground">{label}</div>
                  <div className="text-xs text-muted-foreground">{desc}</div>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>

            <p className="text-xs text-muted-foreground text-center mt-4">
              Click a role above for quick demo login
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
