import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  CalendarClock,
  HeartPulse,
  Hospital,
  Microscope,
  Pill,
  ShieldCheck,
  ShieldPlus,
  Stethoscope,
  UserRoundSearch,
} from "lucide-react";

export interface NavigationItem {
  label: string;
  target: string;
}

export interface IconCardItem {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface SpotlightItem {
  name: string;
  specialty: string;
  note: string;
  image: string;
}

export interface StepItem {
  step: string;
  title: string;
  description: string;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface QuoteItem {
  name: string;
  role: string;
  quote: string;
}

export interface VisualDetailItem {
  image: string;
  title: string;
  detail: string;
}

export const landingPhotos = {
  mri: "/landing/akram-huseyn-brbF5FSnSgI-unsplash.jpg",
  surgeryMonitor: "/landing/marcelo-leal-6pcGTJDuf6M-unsplash.jpg",
  patientRoom: "/landing/martha-dominguez-de-gouveia-KF-h9HMxRKg-unsplash.jpg",
  ivStand: "/landing/natanael-melchor-43LwvC-eQPM-unsplash.jpg",
  pediatricCare: "/landing/pexels-cdc-library-3993239.jpg",
  surgeryTeam: "/landing/pexels-mart-production-7089017.jpg",
  operatingTheatre: "/landing/piron-guillaume-U4FyCp3-KzY-unsplash.jpg",
};

export const navigationItems: NavigationItem[] = [
  { label: "About", target: "features" },
  { label: "Facilities", target: "facilities" },
  { label: "Care Teams", target: "doctors" },
  { label: "How It Works", target: "workflow" },
  { label: "Services", target: "capabilities" },
  { label: "Trust", target: "trust" },
];

export const featureCards: IconCardItem[] = [
  {
    title: "Patient-first access",
    description: "Registration, login, appointments, and pharmacy flows all begin in one calm digital entry point.",
    icon: HeartPulse,
  },
  {
    title: "Doctor workspace",
    description: "Doctors can review appointments, update outcomes, and create prescriptions from their own dashboard.",
    icon: Stethoscope,
  },
  {
    title: "Operational visibility",
    description: "Admins and pharmacy teams track doctors, medicines, queues, and activity without switching systems.",
    icon: ShieldCheck,
  },
  {
    title: "Continuous coordination",
    description: "Patients, clinicians, and hospital staff stay aligned across visits, medicines, and approvals.",
    icon: Activity,
  },
];

export const facilityCards: IconCardItem[] = [
  {
    title: "Imaging and Diagnostics",
    description: "High-precision diagnostic spaces that support faster decisions and more confident care planning.",
    icon: Microscope,
  },
  {
    title: "Live Surgical Support",
    description: "Modern operating environments designed for focused teamwork, monitoring, and procedural safety.",
    icon: ShieldPlus,
  },
  {
    title: "Patient Recovery Rooms",
    description: "Recovery and inpatient spaces built to feel clean, dependable, and quietly reassuring for families.",
    icon: Hospital,
  },
];

export const facilityCardImages = [
  landingPhotos.mri,
  landingPhotos.surgeryMonitor,
  landingPhotos.patientRoom,
];

export const doctorSpotlights: SpotlightItem[] = [
  {
    name: "Surgical Excellence",
    specialty: "Coordinated Operating Teams",
    note: "From pre-op to procedure execution, hospital staff can move through high-focus clinical workflows with less friction.",
    image: landingPhotos.operatingTheatre,
  },
  {
    name: "Pediatric Support",
    specialty: "Family-centered Care",
    note: "The platform helps support care journeys that require clarity, speed, and reassurance for both clinicians and families.",
    image: landingPhotos.pediatricCare,
  },
  {
    name: "Critical Care Readiness",
    specialty: "Monitoring and Response",
    note: "Real-time coordination matters most when procedures, monitoring, and pharmacy action all need to stay in sync.",
    image: landingPhotos.surgeryTeam,
  },
];

export const workflowSteps: StepItem[] = [
  {
    step: "01",
    title: "Enter the hospital portal",
    description: "Patients and staff move through the same secure entry while landing in role-specific experiences.",
  },
  {
    step: "02",
    title: "Choose the right workspace",
    description: "Each user reaches the dashboard that matches their work, whether care delivery or operations.",
  },
  {
    step: "03",
    title: "Take action quickly",
    description: "Book appointments, manage queues, review prescription requests, and update records in fewer steps.",
  },
  {
    step: "04",
    title: "Stay aligned",
    description: "Doctors, patients, administrators, and pharmacy staff stay connected through one shared system.",
  },
];

export const capabilityItems: IconCardItem[] = [
  {
    title: "Doctor discovery",
    description: "Patients can browse specialists and book care with a clearer, more modern interface.",
    icon: UserRoundSearch,
  },
  {
    title: "Appointment handling",
    description: "Confirm, complete, cancel, and follow up on appointments across patient and doctor views.",
    icon: CalendarClock,
  },
  {
    title: "Pharmacy workflow",
    description: "Track medicines, review prescription requests, and coordinate approvals with less manual effort.",
    icon: Pill,
  },
  {
    title: "Operational analytics",
    description: "Leadership gets immediate visibility into staffing, service demand, and appointment activity.",
    icon: BarChart3,
  },
];

export const trustStats: StatItem[] = [
  { label: "Connected care roles", value: "4" },
  { label: "Always-on operations", value: "24/7" },
  { label: "Digital care workflows", value: "End-to-end" },
];

export const testimonials: QuoteItem[] = [
  {
    name: "Clinical Coordination",
    role: "Hospital teams",
    quote: "A calmer digital flow helps hospital teams focus less on chasing information and more on delivering care.",
  },
  {
    name: "Patient Experience",
    role: "Families and visitors",
    quote: "A modern hospital site should feel trustworthy from the first screen and stay simple when it matters most.",
  },
  {
    name: "Operational Reliability",
    role: "Admin and pharmacy",
    quote: "When dashboards and workflows line up, the hospital feels faster, clearer, and more dependable across departments.",
  },
];

export const galleryTiles: VisualDetailItem[] = [
  { image: landingPhotos.ivStand, title: "Treatment Support", detail: "Prepared bedside equipment" },
  { image: landingPhotos.surgeryMonitor, title: "Procedure Monitoring", detail: "Live operating telemetry" },
  { image: landingPhotos.patientRoom, title: "Recovery Spaces", detail: "Comfort-first patient rooms" },
];

export const workflowHighlights = [
  "Patient onboarding stays quick and familiar.",
  "Doctor decisions and prescriptions stay connected.",
  "Operations teams keep the same backend visibility.",
];

export const serviceHighlights = [
  "Shared data across appointments, medicines, and approvals.",
  "Role-specific dashboards without role-specific confusion.",
  "A more credible first impression before login.",
];

export const facilityShowcase: VisualDetailItem[] = [
  {
    image: landingPhotos.mri,
    title: "Diagnostic imaging",
    detail: "High-clarity spaces for faster decisions.",
  },
  {
    image: landingPhotos.surgeryMonitor,
    title: "Live procedure monitoring",
    detail: "Critical views stay visible during surgery.",
  },
  {
    image: landingPhotos.patientRoom,
    title: "Recovery readiness",
    detail: "Clean inpatient environments for comfort and recovery.",
  },
];

export const careTeamShowcase: VisualDetailItem[] = [
  {
    image: landingPhotos.operatingTheatre,
    title: "Operating theatre focus",
    detail: "Teamwork under bright, precise conditions.",
  },
  {
    image: landingPhotos.surgeryTeam,
    title: "Clinical coordination",
    detail: "Real teams moving through high-stakes care together.",
  },
  {
    image: landingPhotos.pediatricCare,
    title: "Family-centered support",
    detail: "Care that feels attentive as well as capable.",
  },
];
