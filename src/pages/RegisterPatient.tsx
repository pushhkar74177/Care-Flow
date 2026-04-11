import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, HeartPulse, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { authAPI } from "@/lib/api";
import { mapUser } from "@/lib/mappers";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";

const RegisterPatient: React.FC = () => {
  const navigate = useNavigate();
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.08 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    phone: "",
    address: "",
  });

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const response = await authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password,
        age: Number(form.age),
        gender: form.gender,
        phone: form.phone,
        address: form.address,
        role: "PATIENT",
      });

      const nextUser = mapUser(response.data.user);
      localStorage.setItem("auth_token", response.data.token);
      localStorage.setItem("auth_user", JSON.stringify(nextUser));
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.error || "Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={scope} className="relative min-h-screen overflow-hidden px-4 py-8 md:px-6 md:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-[8%] h-72 w-72 rounded-full bg-amber-300/12 blur-3xl" />
        <div className="absolute right-[6%] top-[18%] h-80 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1fr_0.95fr]">
        <section className="space-y-8" data-reveal>
          <div className="eyebrow">
            <Activity className="h-3 w-3" />
            New patient onboarding
          </div>
          <div className="space-y-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br from-amber-300 via-amber-400 to-cyan-300 text-slate-950 shadow-[0_20px_50px_-28px_rgba(251,191,36,0.95)]">
              <HeartPulse className="h-8 w-8" />
            </div>
            <div className="space-y-4">
              <h1 className="hero-title max-w-xl">
                Create your patient account and continue into the <span className="text-gradient">care portal</span>.
              </h1>
              <p className="hero-copy">
                Register once with your personal details and secure login credentials. Your name and profile will be saved directly into the database.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2" data-stagger>
            {[
              ["Profile stored", "Patient name, contact details, and profile data are saved to PostgreSQL."],
              ["Secure login", "Email and password become the credentials for future access."],
            ].map(([title, copy]) => (
              <Card key={title} className="surface-card bg-white/[0.05]" data-stagger-item>
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 text-white">
                    <ShieldCheck className="h-5 w-5 text-cyan-200" />
                    <div className="font-display text-xl font-semibold">{title}</div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Card className="surface-card overflow-hidden" data-reveal>
          <CardContent className="p-0">
            <div className="border-b border-white/10 bg-gradient-to-r from-white/[0.08] to-transparent px-6 py-6 md:px-8">
              <div className="eyebrow border-white/[0.12] bg-white/5 text-amber-100">Patient Registration</div>
              <h2 className="mt-4 font-display text-3xl font-semibold text-white">Create account</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Fill in your care profile and login credentials.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 px-6 py-6 md:grid-cols-2 md:px-8 md:py-8">
              <div className="md:col-span-2">
                <Label htmlFor="name" className="text-slate-300">Full Name</Label>
                <Input id="name" value={form.name} onChange={(event) => updateField("name", event.target.value)} className="mt-2" required />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="email" className="text-slate-300">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} className="mt-2" required />
              </div>
              <div>
                <Label htmlFor="password" className="text-slate-300">Password</Label>
                <Input id="password" type="password" value={form.password} onChange={(event) => updateField("password", event.target.value)} className="mt-2" required />
              </div>
              <div>
                <Label htmlFor="confirmPassword" className="text-slate-300">Confirm Password</Label>
                <Input id="confirmPassword" type="password" value={form.confirmPassword} onChange={(event) => updateField("confirmPassword", event.target.value)} className="mt-2" required />
              </div>
              <div>
                <Label htmlFor="age" className="text-slate-300">Age</Label>
                <Input id="age" type="number" min="0" value={form.age} onChange={(event) => updateField("age", event.target.value)} className="mt-2" required />
              </div>
              <div>
                <Label className="text-slate-300">Gender</Label>
                <Select value={form.gender} onValueChange={(value) => updateField("gender", value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-slate-950/95 text-white backdrop-blur-xl">
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="phone" className="text-slate-300">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(event) => updateField("phone", event.target.value)} className="mt-2" required />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address" className="text-slate-300">Address</Label>
                <Input id="address" value={form.address} onChange={(event) => updateField("address", event.target.value)} className="mt-2" />
              </div>
              {error && (
                <div className="md:col-span-2 rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}
              <div className="md:col-span-2 grid gap-3 sm:grid-cols-2">
                <Button type="submit" size="lg" disabled={loading}>
                  {loading ? "Creating account..." : "Create Patient Account"}
                </Button>
                <Button type="button" size="lg" variant="outline" onClick={() => navigate("/login")}>
                  Back to Login
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPatient;
