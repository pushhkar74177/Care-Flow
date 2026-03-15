import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard, Calendar, Users, Pill, Search, Clock,
  LogOut, Heart, Settings, BarChart3, UserCog, Package
} from 'lucide-react';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
}

const roleNavItems: Record<string, NavItem[]> = {
  patient: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Find Doctors', icon: Search, path: '/dashboard/doctors' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Pharmacy', icon: Pill, path: '/dashboard/pharmacy' },
  ],
  doctor: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Schedule', icon: Clock, path: '/dashboard/schedule' },
  ],
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Doctors', icon: UserCog, path: '/dashboard/doctors' },
    { label: 'Appointments', icon: Calendar, path: '/dashboard/appointments' },
    { label: 'Pharmacy', icon: Package, path: '/dashboard/pharmacy' },
    { label: 'Analytics', icon: BarChart3, path: '/dashboard/analytics' },
  ],
  pharmacist: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { label: 'Inventory', icon: Package, path: '/dashboard/inventory' },
    { label: 'Prescriptions', icon: Pill, path: '/dashboard/prescriptions' },
  ],
};

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const navItems = roleNavItems[user.role] || [];
  const displayName = user.name?.trim() || user.email || 'User';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() || '')
    .join('') || 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-60 bg-sidebar text-sidebar-foreground flex flex-col fixed h-full z-10">
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-sidebar-primary" />
            <span className="font-semibold text-sm">MediCare HMS</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 ${
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center text-xs font-medium">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{displayName}</div>
              <div className="text-xs text-sidebar-foreground/50">{roleLabel}</div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-60">
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
