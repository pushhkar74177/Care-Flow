import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";
import { Activity, HeartPulse, Pill, Shield, Stethoscope } from "lucide-react";

const roleInfo = [
  { role: "admin", label: "Admin", email: "admin@hospital.com", icon: Shield, desc: "Control staffing, analytics, and operations." },
  { role: "doctor", label: "Doctor", email: "doctor1@hospital.com", icon: Stethoscope, desc: "Review appointments and patient demand." },
  { role: "patient", label: "Patient", email: "patient@hospital.com", icon: HeartPulse, desc: "Book visits and stay on top of care." },
  { role: "pharmacist", label: "Pharmacist", email: "pharmacy@hospital.com", icon: Pill, desc: "Track fulfillment and medicine inventory." },
];

const quickPassword = (roleEmail: string) => {
  if (roleEmail.includes("admin")) return "admin123";
  if (roleEmail.includes("pharmacy")) return "pharm123";
  if (roleEmail.includes("doctor")) return "doctor123";
  return "patient123";
};

const Login: React.FC = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.08 });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleQuickLogin = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword(quickPassword(roleEmail));
    setSelectedRole(roleEmail);
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    const result = await login(email, password);

    if (result.success) {
      navigate("/dashboard");
      return;
    }

    setError(result.error || "Login failed");
  };

  return (
    <div ref={scope} className="relative min-h-screen overflow-hidden px-4 py-8 md:px-6 md:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-[8%] h-72 w-72 rounded-full bg-amber-300/12 blur-3xl" />
        <div className="absolute right-[6%] top-[18%] h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="absolute bottom-[8%] left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-8" data-reveal>
          <div className="eyebrow">
            <Activity className="h-3 w-3" />
            Smart hospital workspace
          </div>
          <div className="space-y-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br from-amber-300 via-amber-400 to-cyan-300 text-slate-950 shadow-[0_20px_50px_-28px_rgba(251,191,36,0.95)]">
              <HeartPulse className="h-8 w-8" />
            </div>
            <div className="space-y-4">
              <h1 className="hero-title max-w-xl">
                Healthcare dashboards that feel <span className="text-gradient">alive</span>, clear, and trustworthy.
              </h1>
              <p className="hero-copy">
                CareFlow brings appointments, staffing, doctors, and pharmacy workflows into one polished operating layer.
                Use a quick role card to enter the demo instantly.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3" data-stagger>
            {[
              ["4 Roles", "Purpose-built workspaces for each hospital team."],
              ["Live Demo", "One-click role access for stakeholder walkthroughs."],
              ["GSAP Motion", "Smooth reveals that guide attention instead of distracting."],
            ].map(([title, copy]) => (
              <Card key={title} className="surface-card bg-white/5" data-stagger-item>
                <CardContent className="p-5">
                  <div className="font-display text-xl font-semibold text-white">{title}</div>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Card className="surface-card overflow-hidden" data-reveal>
          <CardContent className="p-0">
            <div className="border-b border-white/10 bg-gradient-to-r from-white/[0.08] to-transparent px-6 py-6 md:px-8">
              <div className="eyebrow border-white/[0.12] bg-white/5 text-amber-100">Secure Sign In</div>
              <h2 className="mt-4 font-display text-3xl font-semibold text-white">Welcome back</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Choose a workspace below or enter credentials manually.
              </p>
            </div>

            <div className="space-y-6 px-6 py-6 md:px-8 md:py-8">
              <div className="grid gap-3 sm:grid-cols-2" data-stagger>
                {roleInfo.map(({ role, label, email: roleEmail, icon: Icon, desc }) => (
                  <button
                    key={role}
                    type="button"
                    data-stagger-item
                    onClick={() => handleQuickLogin(roleEmail)}
                    className={`rounded-[24px] border p-4 text-left transition-all duration-300 ${
                      selectedRole === roleEmail
                        ? "border-amber-300/30 bg-gradient-to-br from-amber-300/[0.14] to-cyan-300/10 shadow-[0_22px_50px_-28px_rgba(251,191,36,0.9)]"
                        : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"
                    }`}
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.08] text-amber-200">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-4 font-display text-lg font-semibold text-white">{label}</div>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" data-stagger>
                <div data-stagger-item>
                  <Label htmlFor="email" className="text-sm text-slate-300">
                    Work Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@hospital.com"
                    required
                    className="mt-2"
                  />
                </div>
                <div data-stagger-item>
                  <Label htmlFor="password" className="text-sm text-slate-300">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    required
                    className="mt-2"
                  />
                </div>
                {error && (
                  <div data-stagger-item className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                    {error}
                  </div>
                )}
                <Button type="submit" className="w-full" size="lg" data-stagger-item disabled={loading}>
                  {loading ? "Signing in..." : "Sign In"}
                </Button>
              </form>

              <div className="rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-4 text-sm text-slate-400">
                <div>Demo tip: tap any role card above to auto-fill credentials and jump straight into the interface.</div>
                <button
                  type="button"
                  className="mt-3 font-semibold text-cyan-200 transition-colors hover:text-white"
                  onClick={() => navigate("/register")}
                >
                  New patient? Get started here
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
