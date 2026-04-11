import React, { useRef, useState, type HTMLAttributes, type ImgHTMLAttributes, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  ChevronRight,
  Facebook,
  HeartHandshake,
  HeartPulse,
  Instagram,
  Linkedin,
  Menu,
  ShieldCheck,
  ShieldPlus,
  Sparkles,
  Stethoscope,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  capabilityItems,
  careTeamShowcase,
  doctorSpotlights,
  facilityCardImages,
  facilityCards,
  facilityShowcase,
  galleryTiles,
  landingPhotos,
  navigationItems,
  serviceHighlights,
  testimonials,
  trustStats,
  workflowHighlights,
  workflowSteps,
  featureCards,
} from "@/components/home/home-data";
import { useHomeAnimations } from "@/components/home/use-home-animations";

const interactiveSurfaceClassName =
  "will-change-transform transition-transform duration-500 ease-out motion-reduce:transform-none hover:-translate-y-1.5 hover:scale-[1.008]";

type SectionEyebrowProps = {
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLDivElement>;

function SectionEyebrow({ icon: Icon, children, className, ...props }: SectionEyebrowProps) {
  return (
    <div className={cn("eyebrow", className)} {...props}>
      <Icon className="h-3 w-3" />
      {children}
    </div>
  );
}

type LandingImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "loading" | "decoding"> & {
  priority?: boolean;
};

function LandingImage({ priority = false, className, alt, ...props }: LandingImageProps) {
  return (
    <img
      alt={alt}
      data-media-motion="true"
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      loading={priority ? undefined : "lazy"}
      className={cn("h-full w-full object-cover", className)}
      {...props}
    />
  );
}

type VisualCardProps = {
  src: string;
  alt: string;
  title: string;
  detail: string;
  aspectClassName: string;
  imageClassName?: string;
  className?: string;
  priority?: boolean;
};

function VisualCard({ src, alt, title, detail, aspectClassName, imageClassName, className, priority = false }: VisualCardProps) {
  return (
    <div data-scroll-visual className={cn("surface-card overflow-hidden rounded-[34px] p-3", interactiveSurfaceClassName, className)}>
      <div className={cn("relative overflow-hidden rounded-[26px]", aspectClassName)}>
        <LandingImage src={src} alt={alt} priority={priority} className={imageClassName} />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent p-5 md:p-6">
          <div className="text-xs uppercase tracking-[0.28em] text-cyan-200">{title}</div>
          <p className="mt-2 text-sm leading-6 text-slate-200">{detail}</p>
        </div>
      </div>
    </div>
  );
}

type HomeHeaderProps = {
  onScrollToSection: (id: string) => void;
  onGoToLogin: () => void;
  onGoToRegister: () => void;
};

function HomeHeader({ onScrollToSection, onGoToLogin, onGoToRegister }: HomeHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSectionClick = (id: string) => {
    onScrollToSection(id);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/50 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-3 text-left">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-200 via-sky-200 to-teal-200 text-slate-950 shadow-[0_18px_40px_-24px_rgba(34,211,238,0.9)]">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-lg font-semibold text-white">XYZ Hospital</div>
            <div className="text-xs uppercase tracking-[0.26em] text-slate-400">Multispecialty Care</div>
          </div>
        </button>

        <nav className="hidden items-center gap-8 lg:flex">
          {navigationItems.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => onScrollToSection(item.target)}
              className="text-sm text-slate-300 transition-colors hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button variant="ghost" className="text-slate-200 hover:bg-white/10 hover:text-white" onClick={onGoToLogin}>
            Login
          </Button>
          <Button className="rounded-full bg-cyan-300 text-slate-950 hover:bg-cyan-200" onClick={onGoToRegister}>
            Get Started
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-200 lg:hidden"
          onClick={() => setMenuOpen((current) => !current)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        className={cn(
          "grid overflow-hidden border-t border-white/10 lg:hidden shell-transition",
          menuOpen ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              "flex flex-col gap-3 px-4 py-4 shell-transition",
              menuOpen ? "translate-y-0" : "-translate-y-3",
            )}
          >
            {navigationItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => handleSectionClick(item.target)}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left text-sm text-slate-200 transition-[transform,background-color,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:bg-white/[0.08]"
              >
                {item.label}
              </button>
            ))}
            <Button variant="ghost" className="justify-start text-slate-200 hover:bg-white/10 hover:text-white" onClick={onGoToLogin}>
              Login
            </Button>
            <Button className="justify-start rounded-2xl bg-cyan-300 text-slate-950 hover:bg-cyan-200" onClick={onGoToRegister}>
              Get Started
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);

  useHomeAnimations(rootRef);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;

    element.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={rootRef} className="relative min-h-screen overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[6%] top-16 h-72 w-72 rounded-full bg-cyan-300/12 blur-3xl" />
        <div className="absolute right-[8%] top-28 h-80 w-80 rounded-full bg-sky-300/10 blur-3xl" />
        <div className="absolute bottom-24 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-teal-300/10 blur-3xl" />
      </div>

      <HomeHeader
        onScrollToSection={scrollToSection}
        onGoToLogin={() => navigate("/login")}
        onGoToRegister={() => navigate("/register")}
      />

      <main className="relative">
        <section className="px-4 pb-14 pt-10 md:px-6 md:pb-20 md:pt-14">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1fr_1.02fr] lg:items-center">
            <div className="space-y-8">
              <SectionEyebrow icon={Sparkles} className="border-cyan-200/10 bg-cyan-200/[0.08] text-cyan-100" data-hero-badge>
                Connected hospital care experience
              </SectionEyebrow>

              <div className="space-y-6">
                <h1 data-hero-title className="hero-title max-w-3xl text-4xl leading-[1.04] md:text-6xl">
                  Advanced hospital care, built around <span className="text-gradient">clearer digital workflows</span>.
                </h1>
                <p data-hero-copy className="hero-copy max-w-2xl text-base text-slate-300 md:text-lg">
                  XYZ Hospital now combines a more credible public-facing experience with the same working portal for patients, doctors,
                  administrators, and pharmacy teams. The result feels more modern without changing how the product works.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  data-hero-action
                  size="lg"
                  className="rounded-full bg-cyan-300 px-7 text-slate-950 hover:bg-cyan-200"
                  onClick={() => navigate("/register")}
                >
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  data-hero-action
                  size="lg"
                  variant="outline"
                  className="rounded-full border-white/15 bg-white/[0.04] px-7 text-white hover:bg-white/[0.08]"
                  onClick={() => navigate("/login")}
                >
                  Login
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {trustStats.map((item) => (
                  <div key={item.label} data-hero-panel className="surface-card p-5">
                    <div className="font-display text-3xl font-semibold text-white">{item.value}</div>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div data-hero-panel className={cn("surface-card overflow-hidden", interactiveSurfaceClassName)}>
                <div className="aspect-[5/4]">
                  <LandingImage src={landingPhotos.mri} alt="MRI diagnostic room" priority />
                </div>
              </div>
              <div data-hero-panel className={cn("surface-card overflow-hidden", interactiveSurfaceClassName)}>
                <div className="aspect-[5/4]">
                  <LandingImage src={landingPhotos.patientRoom} alt="Patient recovery room" priority />
                </div>
              </div>
              <div data-hero-panel className={cn("surface-card overflow-hidden md:col-span-2", interactiveSurfaceClassName)}>
                <div className="aspect-[16/10]">
                  <LandingImage src={landingPhotos.operatingTheatre} alt="Surgical team in operation theatre" priority className="object-[center_34%]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" data-animate-section className="px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <SectionEyebrow icon={Users}>About XYZ Hospital</SectionEyebrow>
              <h2 className="section-heading mt-5 text-3xl md:text-4xl">One hospital experience for care delivery, patient access, and operations.</h2>
              <p className="mt-4 hero-copy max-w-2xl">
                The landing page is now designed to feel like a real hospital brand while still leading into the same working product underneath.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {featureCards.map(({ title, description, icon: Icon }) => (
                <Card
                  key={title}
                  data-feature-card
                  className={cn(
                    "group relative overflow-hidden rounded-[30px] border-white/10 bg-white/[0.05] transition-colors hover:border-cyan-200/20",
                    interactiveSurfaceClassName,
                  )}
                >
                  <CardContent className="relative flex h-full flex-col p-6">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.09] text-cyan-100 shadow-[0_18px_30px_-18px_rgba(34,211,238,0.7)]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-6 font-display text-2xl font-semibold text-white">{title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-7 text-slate-300">{description}</p>
                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-cyan-100">
                      Explore workspace
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="facilities" data-animate-section className="px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <SectionEyebrow icon={ShieldPlus}>Signature facilities</SectionEyebrow>
                <h2 className="section-heading mt-5 text-3xl md:text-4xl">Real treatment environments, not decorative placeholders.</h2>
                <p className="mt-4 hero-copy">
                  The visual system now uses real hospital photography so the landing page feels grounded in actual care spaces.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:w-[34rem]">
                {galleryTiles.map((item) => (
                  <div key={item.title} data-hero-panel className="surface-card overflow-hidden p-3">
                    <div className="aspect-[16/10] overflow-hidden rounded-[20px]">
                      <LandingImage src={item.image} alt={item.title} />
                    </div>
                    <div className="mt-3 font-medium text-white">{item.title}</div>
                    <div className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">{item.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[1.18fr_0.82fr]">
              <VisualCard
                src={facilityShowcase[0].image}
                alt={facilityShowcase[0].title}
                title={facilityShowcase[0].title}
                detail={facilityShowcase[0].detail}
                aspectClassName="aspect-[16/10]"
                className="lg:row-span-2"
              />

              <div className="grid gap-6">
                {facilityShowcase.slice(1).map((item) => (
                  <VisualCard
                    key={item.title}
                    src={item.image}
                    alt={item.title}
                    title={item.title}
                    detail={item.detail}
                    aspectClassName="aspect-[16/10]"
                  />
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {facilityCards.map(({ title, description, icon: Icon }, index) => (
                <div key={title} data-facility-card className={cn("surface-card overflow-hidden rounded-[30px]", interactiveSurfaceClassName)}>
                  <div className="aspect-[16/10] overflow-hidden">
                    <LandingImage src={facilityCardImages[index]} alt={title} />
                  </div>
                  <div className="flex items-start gap-4 p-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/[0.08] text-cyan-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
                      <p className="mt-3 text-sm leading-7 text-slate-400">{description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="doctors" data-animate-section className="px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <SectionEyebrow icon={Stethoscope}>Care teams in action</SectionEyebrow>
                <h2 className="section-heading mt-5 text-3xl md:text-4xl">Clinical work looks sharper when the product experience feels credible too.</h2>
              </div>
              <p className="max-w-xl text-sm leading-7 text-slate-400">
                These sections now highlight real treatment settings and care teams so the page feels like a hospital, not a template.
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[0.86fr_1.14fr]">
              <VisualCard
                src={careTeamShowcase[0].image}
                alt={careTeamShowcase[0].title}
                title={careTeamShowcase[0].title}
                detail={careTeamShowcase[0].detail}
                aspectClassName="aspect-[5/4]"
                imageClassName="object-[center_34%]"
              />

              <div className="grid gap-6 md:grid-cols-2">
                {careTeamShowcase.slice(1).map((item) => (
                  <VisualCard
                    key={item.title}
                    src={item.image}
                    alt={item.title}
                    title={item.title}
                    detail={item.detail}
                    aspectClassName="aspect-[5/4]"
                  />
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {doctorSpotlights.map((doctor) => (
                <div key={doctor.name} data-doctor-card className={cn("surface-card overflow-hidden rounded-[30px]", interactiveSurfaceClassName)}>
                  <div className="aspect-[4/5] overflow-hidden">
                    <LandingImage src={doctor.image} alt={doctor.name} />
                  </div>
                  <div className="p-6">
                    <div className="text-xs uppercase tracking-[0.22em] text-cyan-200">{doctor.specialty}</div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white">{doctor.name}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-400">{doctor.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="workflow" data-animate-section className="px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="space-y-6">
                <div>
                  <SectionEyebrow icon={Sparkles}>How it works</SectionEyebrow>
                  <h2 className="section-heading mt-5 text-3xl md:text-4xl">The page is new. The product actions stay the same.</h2>
                  <p className="mt-4 hero-copy">
                    Patients still register, doctors still manage care, admins still coordinate operations, and pharmacy still handles medicine workflows.
                  </p>
                </div>

                <div className={cn("surface-card overflow-hidden rounded-[30px]", interactiveSurfaceClassName)}>
                  <div className="aspect-[16/10] overflow-hidden">
                    <LandingImage src={landingPhotos.pediatricCare} alt="Clinical pediatric care" />
                  </div>
                  <div className="grid gap-4 border-t border-white/10 p-6 sm:grid-cols-3">
                    {workflowHighlights.map((item) => (
                      <div key={item} className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
                        <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Workflow</div>
                        <p className="mt-3 text-sm leading-6 text-slate-300">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute left-5 top-5 hidden h-[calc(100%-2.5rem)] w-px bg-gradient-to-b from-cyan-300/40 via-white/20 to-transparent md:block" />
                <div className="grid gap-4">
                  {workflowSteps.map((item) => (
                    <div key={item.step} data-step-card className="surface-card relative rounded-[28px] p-5 md:pl-16">
                      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-cyan-300 text-sm font-semibold text-slate-950 md:absolute md:left-0 md:top-5">
                        {item.step}
                      </div>
                      <div className="font-display text-xl font-semibold text-white">{item.title}</div>
                      <p className="mt-2 text-sm leading-7 text-slate-400">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="capabilities" data-animate-section className="px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <SectionEyebrow icon={BarChart3}>Digital care services</SectionEyebrow>
                <h2 className="section-heading mt-5 text-3xl md:text-4xl">Every role still reaches the same working tools under the hood.</h2>
              </div>
              <p className="max-w-xl text-sm leading-7 text-slate-400">
                The redesign changes presentation, not the underlying hospital flows you've already built.
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
              <div className={cn("surface-card overflow-hidden rounded-[30px]", interactiveSurfaceClassName)}>
                <div className="aspect-[16/10] overflow-hidden">
                  <LandingImage src={landingPhotos.ivStand} alt="Hospital equipment detail" />
                </div>
                <div className="grid gap-3 border-t border-white/10 p-6">
                  {serviceHighlights.map((item) => (
                    <div key={item} className="rounded-[20px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm leading-6 text-slate-300">
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {capabilityItems.map(({ title, description, icon: Icon }) => (
                  <div key={title} data-capability-card className="surface-card rounded-[28px] p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-200/25 to-sky-200/10 text-cyan-100">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-white">{title}</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-400">{description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="trust" data-animate-section className="px-4 py-14 md:px-6 md:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="surface-card p-7">
                <SectionEyebrow icon={ShieldCheck}>Trusted experience</SectionEyebrow>
                <h2 className="section-heading mt-5 text-3xl md:text-4xl">Designed to feel more trustworthy from the first scroll.</h2>
                <p className="mt-4 text-sm leading-7 text-slate-400">
                  The landing page now carries real hospital imagery and clearer structure while still routing into the same login and dashboard system.
                </p>

                <div className="mt-8 overflow-hidden rounded-[30px] border border-white/10">
                  <div className="aspect-[4/3] overflow-hidden">
                    <LandingImage src={landingPhotos.ivStand} alt="Hospital IV stand" />
                  </div>
                </div>
              </div>

              <div className="grid gap-5">
                {testimonials.map((item) => (
                  <div key={item.name} data-testimonial-card className="surface-card rounded-[28px] p-6">
                    <div className="flex items-center gap-1 text-cyan-200">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Sparkles key={index} className="h-4 w-4" />
                      ))}
                    </div>
                    <p className="mt-4 text-base leading-8 text-slate-200">"{item.quote}"</p>
                    <div className="mt-5">
                      <div className="font-semibold text-white">{item.name}</div>
                      <div className="text-sm text-slate-400">{item.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-10 pt-6 md:px-6 md:pb-14">
          <div className="mx-auto max-w-7xl">
            <div className="surface-card overflow-hidden rounded-[34px] p-7 md:p-10">
              <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <SectionEyebrow icon={HeartHandshake} className="border-cyan-200/10 bg-cyan-200/[0.06] text-cyan-100">
                    Ready when you are
                  </SectionEyebrow>
                  <h2 className="section-heading mt-5 text-3xl md:text-4xl">Enter the hospital portal and continue with the same working product.</h2>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400">
                    The landing page is rebuilt, but patients still register the same way, doctors still sign in the same way, and all dashboards remain connected to the same backend.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <Button size="lg" className="rounded-full bg-cyan-300 px-7 text-slate-950 hover:bg-cyan-200" onClick={() => navigate("/login")}>
                    Go to Login
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full border-white/15 bg-white/[0.04] px-7 text-white hover:bg-white/[0.08]"
                    onClick={() => navigate("/register")}
                  >
                    Register Patient
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-8 md:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-display text-xl font-semibold text-white">XYZ Hospital</div>
            <p className="mt-2 text-sm text-slate-400">Advanced care spaces, connected digital workflows, and a cleaner first impression.</p>
          </div>

          <div className="flex flex-col gap-4 md:items-end">
            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-400">
              <button type="button" className="transition-colors hover:text-white" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                About
              </button>
              <button type="button" className="transition-colors hover:text-white" onClick={() => scrollToSection("trust")}>
                Contact
              </button>
              <button type="button" className="transition-colors hover:text-white" onClick={() => scrollToSection("capabilities")}>
                Services
              </button>
            </div>
            <div className="flex items-center gap-3">
              {[Linkedin, Instagram, Facebook].map((Icon, index) => (
                <button
                  key={index}
                  type="button"
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-cyan-200/20 hover:text-white",
                    interactiveSurfaceClassName,
                  )}
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  aria-label="Social link"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
