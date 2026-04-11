import React, { useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";
import gsap from "gsap";
import {
  BarChart3,
  Calendar,
  Clock,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Search,
  ShieldCheck,
  Sparkles,
  UserCog,
  X,
} from "lucide-react";

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
}

const roleNavItems: Record<string, NavItem[]> = {
  patient: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Find Doctors", icon: Search, path: "/dashboard/doctors" },
    { label: "Appointments", icon: Calendar, path: "/dashboard/appointments" },
    { label: "Pharmacy", icon: Pill, path: "/dashboard/pharmacy" },
  ],
  doctor: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Appointments", icon: Calendar, path: "/dashboard/appointments" },
    { label: "Schedule", icon: Clock, path: "/dashboard/schedule" },
    { label: "Prescriptions", icon: Pill, path: "/dashboard/prescriptions" },
  ],
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Doctors", icon: UserCog, path: "/dashboard/doctors" },
    { label: "Appointments", icon: Calendar, path: "/dashboard/appointments" },
    { label: "Pharmacy", icon: Package, path: "/dashboard/pharmacy" },
    { label: "Analytics", icon: BarChart3, path: "/dashboard/analytics" },
  ],
  pharmacist: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Inventory", icon: Package, path: "/dashboard/inventory" },
    { label: "Prescriptions", icon: Pill, path: "/dashboard/prescriptions" },
  ],
};

const roleThemes: Record<string, { badge: string; description: string }> = {
  patient: {
    badge: "Patient Care",
    description: "Appointments, doctors, and pharmacy updates in one calm workspace.",
  },
  doctor: {
    badge: "Clinical Desk",
    description: "See your day, review requests, and stay ahead of patient demand.",
  },
  admin: {
    badge: "Operations Hub",
    description: "Run staffing, appointments, and analytics from a single control layer.",
  },
  pharmacist: {
    badge: "Pharmacy Ops",
    description: "Track inventory, prescription demand, and fulfillment workload.",
  },
};

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });
  const asideRef = useRef<HTMLElement>(null);
  const roleCardRef = useRef<HTMLDivElement>(null);
  const profileTileRef = useRef<HTMLButtonElement>(null);
  const logoutButtonRef = useRef<HTMLButtonElement>(null);
  const activeGlowTileRef = useRef<HTMLElement | null>(null);

  if (!user) return null;

  const navItems = roleNavItems[user.role] || [];
  const displayName = user.name?.trim() || user.email || "User";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U";
  const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);
  const roleTheme = roleThemes[user.role] || roleThemes.patient;
  const canOpenProfile = user.role === "patient" || user.role === "doctor";
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getGlowTile = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return null;
    return target.closest<HTMLElement>(".surface-card, .metric-card, .hero-panel, [data-profile-tile='true']");
  };

  const clearGlowTile = (tile?: HTMLElement | null) => {
    const nextTile = tile ?? activeGlowTileRef.current;
    if (!nextTile) return;
    nextTile.removeAttribute("data-pointer-active");
    nextTile.style.removeProperty("--pointer-x");
    nextTile.style.removeProperty("--pointer-y");
    if (activeGlowTileRef.current === nextTile) {
      activeGlowTileRef.current = null;
    }
  };

  const setGlowTilePosition = (tile: HTMLElement, clientX: number, clientY: number) => {
    const bounds = tile.getBoundingClientRect();
    tile.setAttribute("data-pointer-active", "true");
    tile.style.setProperty("--pointer-x", `${clientX - bounds.left}px`);
    tile.style.setProperty("--pointer-y", `${clientY - bounds.top}px`);
    activeGlowTileRef.current = tile;
  };

  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (event) => {
    const tile = getGlowTile(event.target);
    if (!tile) return;
    if (activeGlowTileRef.current && activeGlowTileRef.current !== tile) {
      clearGlowTile(activeGlowTileRef.current);
    }
    setGlowTilePosition(tile, event.clientX, event.clientY);
  };

  const handlePointerOver: React.PointerEventHandler<HTMLDivElement> = (event) => {
    const tile = getGlowTile(event.target);
    if (!tile) return;
    if (activeGlowTileRef.current && activeGlowTileRef.current !== tile) {
      clearGlowTile(activeGlowTileRef.current);
    }
    setGlowTilePosition(tile, event.clientX, event.clientY);
  };

  const handlePointerLeave: React.PointerEventHandler<HTMLDivElement> = (event) => {
    const tile = getGlowTile(event.target);
    if (tile) {
      clearGlowTile(tile);
    }
  };

  useLayoutEffect(() => {
    if (!asideRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const navButtons = asideRef.current.querySelectorAll<HTMLElement>("[data-nav-item]");
    const timeline = gsap.timeline({
      defaults: { ease: "power3.out" },
    });

    if (sidebarOpen) {
      timeline
        .to(
          asideRef.current,
          {
            width: window.innerWidth >= 1024 ? 290 : 290,
            x: 0,
            duration: 0.48,
          },
          0,
        )
        .fromTo(
          [roleCardRef.current, profileTileRef.current, logoutButtonRef.current].filter(Boolean),
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.34, stagger: 0.06 },
          0.08,
        )
        .fromTo(
          navButtons,
          { autoAlpha: 0, x: -16 },
          { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.035 },
          0.12,
        );
    } else {
      timeline
        .to(navButtons, { autoAlpha: 0.82, x: 0, duration: 0.18, stagger: 0.015 }, 0)
        .to(
          [roleCardRef.current, profileTileRef.current, logoutButtonRef.current].filter(Boolean),
          { autoAlpha: 0.92, y: 0, duration: 0.2 },
          0,
        )
        .to(
          asideRef.current,
          {
            width: window.innerWidth >= 1024 ? 104 : 290,
            duration: 0.38,
            ease: "power2.inOut",
          },
          0,
        );
    }

    return () => timeline.kill();
  }, [sidebarOpen]);

  return (
    <div
      ref={scope}
      className="min-h-screen bg-transparent text-white"
      onPointerMove={handlePointerMove}
      onPointerOver={handlePointerOver}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        aria-label="Close navigation overlay"
        className={cn(
          "fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm shell-transition lg:hidden",
          sidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        ref={asideRef}
        className={cn(
          "shell-transition fixed inset-y-0 left-0 z-40 flex w-[290px] flex-col border-r border-white/10 bg-[linear-gradient(180deg,rgba(7,12,26,0.96),rgba(8,15,29,0.92))] px-4 py-5 shadow-[0_24px_80px_-32px_rgba(2,6,23,0.95)] backdrop-blur-2xl will-change-transform",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-[104px]",
        )}
      >
        <div className="flex items-center justify-between gap-3 px-2" data-reveal>
          <button
            type="button"
            onClick={() => setSidebarOpen((current) => !current)}
            className="flex flex-1 items-center gap-3 rounded-[24px] border border-white/10 bg-white/[0.06] px-3 py-3 text-left transition-all duration-300 hover:bg-white/10"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-cyan-300 text-slate-950 shadow-[0_14px_28px_-16px_rgba(251,191,36,0.9)]">
              <HeartPulse className="h-6 w-6" />
            </div>
            {sidebarOpen && (
              <div>
                <div className="font-display text-lg font-semibold text-white">CareFlow</div>
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Health OS</div>
              </div>
            )}
          </button>
          <button
            type="button"
            className="rounded-full border border-white/10 bg-white/[0.06] p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={cn("mt-6 px-2", !sidebarOpen && "lg:hidden")} data-reveal>
          <div ref={roleCardRef} className="rounded-[26px] border border-white/10 bg-white/[0.06] p-4">
            <div className="eyebrow w-fit border-0 bg-white/[0.08] px-0 py-0 text-[10px] tracking-[0.32em] text-amber-200">
              <Sparkles className="h-3 w-3" />
              {roleTheme.badge}
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-300">{roleTheme.description}</p>
          </div>
        </div>

        <nav className="mt-6 flex-1 space-y-2 overflow-y-auto px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                data-nav-item
                onClick={() => {
                  navigate(item.path);
                  if (window.innerWidth < 1024) {
                    setSidebarOpen(false);
                  }
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-[22px] border px-3 py-3 text-sm font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-out",
                  sidebarOpen ? "justify-start" : "justify-center lg:px-0",
                  isActive
                    ? "border-amber-300/20 bg-gradient-to-r from-amber-400/18 to-cyan-400/12 text-white shadow-[0_18px_36px_-24px_rgba(251,191,36,0.9)]"
                    : "border-transparent bg-transparent text-slate-400 hover:translate-x-1 hover:border-white/[0.08] hover:bg-white/[0.06] hover:text-white",
                )}
                title={!sidebarOpen ? item.label : undefined}
              >
                <item.icon className={cn("h-4 w-4", isActive ? "text-amber-200" : "text-slate-400")} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="mt-6 space-y-3 px-2" data-reveal>
          <button
            ref={profileTileRef}
            type="button"
            data-profile-tile="true"
            onClick={() => {
              if (canOpenProfile) {
                navigate("/dashboard/profile");
              }
            }}
            className={cn(
              "w-full rounded-[26px] border border-white/10 bg-white/[0.06] p-4 text-left transition-all duration-300",
              canOpenProfile ? "cursor-pointer hover:border-amber-300/20 hover:bg-white/[0.08]" : "cursor-default",
            )}
            title={canOpenProfile ? "Open profile" : undefined}
          >
            <div className="flex items-center gap-3">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={displayName}
                  className="h-12 w-12 rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-200 to-cyan-200 text-sm font-bold text-slate-950">
                  {initials}
                </div>
              )}
              {sidebarOpen && (
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">{displayName}</div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                    {roleLabel}
                  </div>
                  {canOpenProfile && <div className="mt-2 text-[11px] uppercase tracking-[0.24em] text-amber-200/80">Open profile</div>}
                </div>
              )}
            </div>
          </button>
          <Button
            ref={logoutButtonRef}
            variant="outline"
            onClick={handleLogout}
            className={cn("w-full justify-center", sidebarOpen && "justify-start")}
          >
            <LogOut className="h-4 w-4" />
            {sidebarOpen && "Sign Out"}
          </Button>
        </div>
      </aside>

      <main
        className={cn(
            "min-h-screen transition-all duration-300",
          "shell-transition",
          sidebarOpen ? "lg:pl-[322px]" : "lg:pl-[136px]",
        )}
      >
        <div className="px-4 py-4 md:px-6 md:py-6">
          <header className="surface-card sticky top-4 z-20 mb-6 flex flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between" data-reveal>
            <div>
              <div className="eyebrow">
                <Sparkles className="h-3 w-3" />
                Live workspace
              </div>
              <div className="mt-3">
                <div className="font-display text-2xl font-semibold text-white md:text-3xl">{roleTheme.badge}</div>
                <p className="mt-1 text-sm text-slate-400">{todayLabel}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
              </button>
              <div className="hidden rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm text-slate-300 md:flex md:items-center md:gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                System healthy
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
