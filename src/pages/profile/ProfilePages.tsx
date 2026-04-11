import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useHospital } from "@/contexts/HospitalContext";
import { profileAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useGsapReveal } from "@/hooks/use-gsap-reveal";

const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024;

interface DoctorProfileData {
  specialty: string;
  experience: number;
  bio: string;
}

interface PatientProfileData {
  age: number;
  gender: string;
  phone: string;
  address: string;
  medicalHistory: string;
}

interface ProfileState {
  name: string;
  email: string;
  avatar: string;
  password: string;
  doctor: DoctorProfileData;
  patient: PatientProfileData;
}

const emptyState: ProfileState = {
  name: "",
  email: "",
  avatar: "",
  password: "",
  doctor: {
    specialty: "",
    experience: 0,
    bio: "",
  },
  patient: {
    age: 0,
    gender: "",
    phone: "",
    address: "",
    medicalHistory: "",
  },
};

const ProfileShell: React.FC<{
  title: string;
  eyebrow: string;
  description: string;
  children: React.ReactNode;
}> = ({ title, eyebrow, description, children }) => {
  const scope = useGsapReveal<HTMLDivElement>({ delay: 0.05 });

  return (
    <div ref={scope} className="page-shell">
      <section className="hero-panel" data-reveal>
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="hero-title mt-4">{title}</h1>
        <p className="hero-copy mt-3">{description}</p>
      </section>
      {children}
    </div>
  );
};

const ProfilePhotoCard: React.FC<{
  name: string;
  avatar: string;
  onAvatarChange: (value: string) => void;
}> = ({ name, avatar, onAvatarChange }) => {
  const { toast } = useToast();
  const preview = avatar?.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || "User")}`;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Please upload an image file", variant: "destructive" });
      event.target.value = "";
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      toast({ title: "Image must be smaller than 2 MB", variant: "destructive" });
      event.target.value = "";
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Unable to read image"));
      reader.readAsDataURL(file);
    }).catch(() => "");

    if (!dataUrl) {
      toast({ title: "Unable to process image", variant: "destructive" });
      event.target.value = "";
      return;
    }

    onAvatarChange(dataUrl);
    event.target.value = "";
  };

  return (
    <Card className="surface-card" data-reveal>
      <CardHeader>
        <CardTitle className="section-heading">Profile photo</CardTitle>
        <p className="subtle-copy">Upload an image and it will be stored directly in the database with your profile.</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <img src={preview} alt={name || "Profile"} className="h-24 w-24 rounded-[28px] object-cover" />
          <div className="text-sm text-slate-400">Square photos work best. Max file size: 2 MB.</div>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="inline-flex cursor-pointer items-center justify-center rounded-[18px] border border-white/10 bg-slate-950/70 px-4 py-3 text-sm font-medium text-white transition-colors hover:border-amber-300/20 hover:bg-slate-900/80">
            Upload photo
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
          {avatar && (
            <Button type="button" variant="outline" onClick={() => onAvatarChange("")}>
              Remove photo
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const BaseProfileForm: React.FC<{
  title: string;
  description: string;
  state: ProfileState;
  setState: React.Dispatch<React.SetStateAction<ProfileState>>;
  onSave: () => Promise<void>;
  saving: boolean;
  extraFields: React.ReactNode;
}> = ({ title, description, state, setState, onSave, saving, extraFields }) => (
  <Card className="surface-card" data-reveal>
    <CardHeader>
      <CardTitle className="section-heading">{title}</CardTitle>
      <p className="subtle-copy">{description}</p>
    </CardHeader>
    <CardContent className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="space-y-2 text-sm text-slate-300">
          <span>Full name</span>
          <input
            value={state.name}
            onChange={(event) => setState((current) => ({ ...current, name: event.target.value }))}
            className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
          />
        </label>
        <label className="space-y-2 text-sm text-slate-300">
          <span>Email</span>
          <input
            type="email"
            value={state.email}
            onChange={(event) => setState((current) => ({ ...current, email: event.target.value }))}
            className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
          />
        </label>
      </div>

      {extraFields}

      <label className="space-y-2 text-sm text-slate-300">
        <span>New password</span>
        <input
          type="password"
          value={state.password}
          onChange={(event) => setState((current) => ({ ...current, password: event.target.value }))}
          className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
          placeholder="Leave blank to keep current password"
        />
      </label>

      <div className="flex flex-wrap gap-3">
        <Button type="button" disabled={saving} onClick={() => void onSave()}>
          {saving ? "Saving..." : "Save profile"}
        </Button>
      </div>
    </CardContent>
  </Card>
);

const useProfileForm = () => {
  const { refreshUser } = useAuth();
  const { refreshData } = useHospital();
  const { toast } = useToast();
  const [state, setState] = useState<ProfileState>(emptyState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await profileAPI.getMyProfile();
      const profile = response.data;

      setState({
        name: profile.name ?? "",
        email: profile.email ?? "",
        avatar: profile.avatar ?? "",
        password: "",
        doctor: {
          specialty: profile.doctor?.specialty ?? "",
          experience: profile.doctor?.experience ?? 0,
          bio: profile.doctor?.bio ?? "",
        },
        patient: {
          age: profile.patient?.age ?? 0,
          gender: profile.patient?.gender ?? "",
          phone: profile.patient?.phone ?? "",
          address: profile.patient?.address ?? "",
          medicalHistory: profile.patient?.medicalHistory ?? "",
        },
      });
    } catch (error: any) {
      toast({ title: error?.response?.data?.error || "Unable to load profile", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
  }, []);

  const saveProfile = async (payload: Record<string, unknown>) => {
    try {
      setSaving(true);
      await profileAPI.updateMyProfile(payload);
      await refreshUser();
      await refreshData();
      toast({ title: "Profile updated successfully" });
    } catch (error: any) {
      toast({ title: error?.response?.data?.error || "Unable to update profile", variant: "destructive" });
      throw error;
    } finally {
      setSaving(false);
    }
  };

  return { state, setState, loading, saving, saveProfile };
};

export const PatientProfilePage: React.FC = () => {
  const { state, setState, loading, saving, saveProfile } = useProfileForm();

  const payload = useMemo(
    () => ({
      name: state.name,
      email: state.email,
      avatar: state.avatar,
      password: state.password || undefined,
      age: state.patient.age,
      gender: state.patient.gender,
      phone: state.patient.phone,
      address: state.patient.address,
      medicalHistory: state.patient.medicalHistory,
    }),
    [state],
  );

  if (loading) {
    return <div className="surface-card p-8 text-center text-slate-400">Loading profile...</div>;
  }

  return (
    <ProfileShell
      eyebrow="Patient Profile"
      title="Manage your care profile"
      description="Update your contact details, health notes, and login information in one place."
    >
      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
        <ProfilePhotoCard name={state.name} avatar={state.avatar} onAvatarChange={(value) => setState((current) => ({ ...current, avatar: value }))} />
        <BaseProfileForm
          title="Personal details"
          description="These details are saved to your database profile and used throughout the patient experience."
          state={state}
          setState={setState}
          saving={saving}
          onSave={() => saveProfile(payload)}
          extraFields={
            <>
              <div className="grid gap-4 lg:grid-cols-3">
                <label className="space-y-2 text-sm text-slate-300">
                  <span>Age</span>
                  <input
                    type="number"
                    min={0}
                    value={state.patient.age}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        patient: { ...current.patient, age: Number(event.target.value) || 0 },
                      }))
                    }
                    className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                  />
                </label>
                <label className="space-y-2 text-sm text-slate-300">
                  <span>Gender</span>
                  <select
                    value={state.patient.gender}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        patient: { ...current.patient, gender: event.target.value },
                      }))
                    }
                    className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="space-y-2 text-sm text-slate-300">
                  <span>Phone</span>
                  <input
                    value={state.patient.phone}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        patient: { ...current.patient, phone: event.target.value },
                      }))
                    }
                    className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                  />
                </label>
              </div>
              <label className="space-y-2 text-sm text-slate-300">
                <span>Address</span>
                <input
                  value={state.patient.address}
                  onChange={(event) =>
                    setState((current) => ({
                      ...current,
                      patient: { ...current.patient, address: event.target.value },
                    }))
                  }
                  className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                />
              </label>
              <label className="space-y-2 text-sm text-slate-300">
                <span>Medical history</span>
                <textarea
                  rows={5}
                  value={state.patient.medicalHistory}
                  onChange={(event) =>
                    setState((current) => ({
                      ...current,
                      patient: { ...current.patient, medicalHistory: event.target.value },
                    }))
                  }
                  className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                  placeholder="Allergies, chronic conditions, prior notes..."
                />
              </label>
            </>
          }
        />
      </div>
    </ProfileShell>
  );
};

export const DoctorProfilePage: React.FC = () => {
  const { state, setState, loading, saving, saveProfile } = useProfileForm();

  const payload = useMemo(
    () => ({
      name: state.name,
      email: state.email,
      avatar: state.avatar,
      password: state.password || undefined,
      specialty: state.doctor.specialty,
      experience: state.doctor.experience,
      bio: state.doctor.bio,
    }),
    [state],
  );

  if (loading) {
    return <div className="surface-card p-8 text-center text-slate-400">Loading profile...</div>;
  }

  return (
    <ProfileShell
      eyebrow="Doctor Profile"
      title="Manage your clinician profile"
      description="Keep your public details, specialty information, and login credentials in sync with the database."
    >
      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
        <ProfilePhotoCard name={state.name} avatar={state.avatar} onAvatarChange={(value) => setState((current) => ({ ...current, avatar: value }))} />
        <BaseProfileForm
          title="Professional details"
          description="Changes here update the doctor profile shown across appointments and directory views."
          state={state}
          setState={setState}
          saving={saving}
          onSave={() => saveProfile(payload)}
          extraFields={
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                <label className="space-y-2 text-sm text-slate-300">
                  <span>Specialty</span>
                  <input
                    value={state.doctor.specialty}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        doctor: { ...current.doctor, specialty: event.target.value },
                      }))
                    }
                    className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                  />
                </label>
                <label className="space-y-2 text-sm text-slate-300">
                  <span>Experience (years)</span>
                  <input
                    type="number"
                    min={0}
                    value={state.doctor.experience}
                    onChange={(event) =>
                      setState((current) => ({
                        ...current,
                        doctor: { ...current.doctor, experience: Number(event.target.value) || 0 },
                      }))
                    }
                    className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                  />
                </label>
              </div>
              <label className="space-y-2 text-sm text-slate-300">
                <span>Professional bio</span>
                <textarea
                  rows={6}
                  value={state.doctor.bio}
                  onChange={(event) =>
                    setState((current) => ({
                      ...current,
                      doctor: { ...current.doctor, bio: event.target.value },
                    }))
                  }
                  className="w-full rounded-[20px] border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none"
                />
              </label>
            </>
          }
        />
      </div>
    </ProfileShell>
  );
};
