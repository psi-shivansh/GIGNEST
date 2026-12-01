import React, { useState } from "react";
import { ArrowRight, Check, MapPin, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import {
  CITY_NAMES,
  formatINR,
  getFreelancerAvgPracticeScore,
  getFreelancerTrustScore,
  HERO_IMAGE,
  NEST_IMAGE,
} from "../data/seedData";
import type { CityName, FreelancerProfile, LocalProject, UserRole } from "../types";

interface LandingPageProps {
  freelancers: FreelancerProfile[];
  projects: LocalProject[];
  onStartAuth: (initialRole: UserRole) => void;
}

const COMPARISON_ROWS = [
  {
    dimension: "Who you compete with",
    gignest: "Students in your own neighborhood & city (like Jaipur, Bengaluru, Pune)",
    global: "Millions of global profiles racing to the bottom at ₹400 gigs",
  },
  {
    dimension: "Landing your first client",
    gignest: "AI Client Bot builds a verified starter portfolio first",
    global: "Cold-start trap: zero reviews means zero replies",
  },
  {
    dimension: "Trust & quality proof",
    gignest: "Timed skill certificate + Trust Score + AI project rubric",
    global: "Self-claimed skills and easily gamed 5-star reviews",
  },
  {
    dimension: "Pricing for local shops",
    gignest: "Affordable ₹1,800–₹5,500 student rates with local accountability",
    global: "Expensive agency retainers or unpredictable remote handoffs",
  },
  {
    dimension: "Practice safety",
    gignest: "Risk-free practice in The Nest with zero public ratings",
    global: "One shaky first project permanently stains your profile",
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  freelancers,
  projects,
  onStartAuth,
}) => {
  const [selectedCity, setSelectedCity] = useState<CityName>("Jaipur");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [nestImgFailed, setNestImgFailed] = useState(false);

  const cityFreelancers = freelancers.filter((f) => f.city === selectedCity).slice(0, 3);
  const cityProjects = projects.filter((p) => p.city === selectedCity).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-slate-900 flex flex-col">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <BrandLogo size="md" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#how-it-works"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#why-gignest"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Why not Fiverr
            </a>
            <a
              href="#local-hubs"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Local hubs
            </a>
            <a
              href="#trust-score"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Trust score
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onStartAuth("freelancer")}
              className="px-4 py-2 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-14 lg:pt-16 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold text-teal-800 mb-3">
                Hyperlocal student marketplace · Jaipur · Bengaluru · Pune
              </p>
              <h1 className="font-display font-bold text-slate-950 tracking-tight leading-[1.08] text-[clamp(2.25rem,4vw,3.75rem)]">
                Your first client is just around the corner.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                GigNest pairs Indian college freelancers with neighborhood cafes, boutiques, and
                local businesses right down the lane. Verify your craft with a timed skill test,
                practice safely with an AI client in{" "}
                <strong className="font-semibold text-slate-800">The Nest</strong>, and take flight
                on local paid projects.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onStartAuth("freelancer")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                >
                  I'm a Freelancer
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartAuth("business")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-teal-900 bg-white border border-teal-800/30 hover:bg-teal-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
                >
                  I'm a Business
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-500">
                <span>No bidding wars</span>
                <span aria-hidden="true">·</span>
                <span>Risk-free AI client training</span>
                <span aria-hidden="true">·</span>
                <span>Local student rates (₹1,800–₹5,500)</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Student freelancer presenting brand concepts to a neighborhood cafe owner"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-teal-50 flex flex-col items-center justify-center p-8 text-center">
                    <MapPin className="w-10 h-10 text-teal-700 mb-3" />
                    <p className="font-display font-semibold text-lg text-slate-900">
                      Local student talent meets neighborhood craft
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      Jaipur · Bengaluru · Pune
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5 sm:p-6">
                  <p className="text-sm font-medium text-white">
                    “Aanya dropped by our C-Scheme cafe for chai and delivered our winter kulhad
                    menu in four days for ₹2,500.”
                  </p>
                  <p className="mt-1 text-xs text-slate-200">
                    Neha Agarwal · Owner, Tapri & Chai Co. · Jaipur
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column proof strip */}
          <div className="mt-10 bg-white border border-slate-200 rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200">
            <div className="p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-950 tabular-nums">
                3 Cities
              </p>
              <p className="mt-1 text-sm text-slate-600">
                12 campus-adjacent neighborhoods matched by area
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-slate-950 tabular-nums">
                70%+
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Timed skill-test pass bar required for every certificate
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-amber-600 tabular-nums">
                2 Briefs
              </p>
              <p className="mt-1 text-sm text-slate-600">
                AI client practice projects completed before Take Flight unlocks
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-teal-800 tabular-nums">
                ₹1.8k–₹5.5k
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Typical neighborhood project budget for Indian local shops
              </p>
            </div>
          </div>
        </section>

        {/* How it works — 3 Steps */}
        <section id="how-it-works" className="border-t border-slate-200 bg-white py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-amber-700">How GigNest works</p>
              <h2 className="mt-2 font-display font-bold text-3xl sm:text-4xl text-slate-950 tracking-tight">
                From classroom skills to your first local paycheck in three steps.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-[#F9FAFB]">
                <div className="p-6 sm:p-7">
                  <p className="font-mono text-xs font-semibold text-teal-800">STEP 01</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-slate-950">
                    01. Prove your skill
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Choose your craft — Graphic Design, Web Development, Content Writing, Social
                    Media, or Video Editing — and complete a 10-question timed exam. Score 70% or
                    higher to earn a downloadable, verifiable GigNest Certificate with a unique ID.
                  </p>
                </div>

                <div className="p-6 sm:p-7">
                  <p className="font-mono text-xs font-semibold text-amber-700">STEP 02</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-slate-950">
                    02. Practice with AI in The Nest
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Before meeting a real shop owner, run through realistic neighborhood briefs with
                    our AI Client Bot. Ask clarifying questions, handle a real revision request, and
                    receive private scores on communication, quality, and timeliness. Completed
                    projects auto-populate your portfolio.
                  </p>
                </div>

                <div className="p-6 sm:p-7">
                  <p className="font-mono text-xs font-semibold text-teal-800">STEP 03</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-slate-950">
                    03. Get hired locally on Take Flight
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Pass your test and finish two AI practice projects to open the Take Flight local
                    job board. Apply directly to cafes, bookstores, studios, and clinics in your own
                    area using your verified Trust Score and starter portfolio.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex-1 min-h-[260px]">
                  {!nestImgFailed ? (
                    <img
                      src={NEST_IMAGE}
                      alt="College student study desk overlooking a neighborhood street"
                      referrerPolicy="no-referrer"
                      onError={() => setNestImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-amber-50 flex items-center justify-center p-8 text-center">
                      <p className="font-display font-semibold text-slate-800">
                        The Nest — Risk-free AI client rehearsal
                      </p>
                    </div>
                  )}
                </div>

                <div
                  id="trust-score"
                  className="rounded-2xl border border-slate-200 bg-[#F9FAFB] p-6"
                >
                  <div className="flex items-center gap-2 text-teal-800 font-semibold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>How the GigNest Trust Score works</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Local businesses do not have to gamble on blank student profiles. Every
                    freelancer earns a transparent 0–99 Trust Score combining:
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-slate-200 text-sm">
                    <div>
                      <p className="font-mono font-semibold text-slate-950 tabular-nums">40%</p>
                      <p className="text-xs text-slate-600 mt-0.5">Skill test score</p>
                    </div>
                    <div>
                      <p className="font-mono font-semibold text-amber-700 tabular-nums">40%</p>
                      <p className="text-xs text-slate-600 mt-0.5">AI Nest rubric</p>
                    </div>
                    <div>
                      <p className="font-mono font-semibold text-teal-800 tabular-nums">20%</p>
                      <p className="text-xs text-slate-600 mt-0.5">Local jobs done</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why not Fiverr? Comparison Section */}
        <section id="why-gignest" className="border-t border-slate-200 bg-[#F9FAFB] py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-teal-800">Why not Fiverr or Upwork?</p>
              <h2 className="mt-2 font-display font-bold text-3xl sm:text-4xl text-slate-950 tracking-tight">
                Global platforms reward low bids. GigNest rewards neighborhood trust.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Beginners lose on giant marketplaces because they have zero reviews and compete
                against thousands of overseas accounts. Local businesses lose because agencies cost
                too much and strangers disappear mid-project.
              </p>
            </div>

            <div className="mt-10 bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="py-4 px-6 text-xs font-semibold text-slate-500 w-1/4">
                        What matters
                      </th>
                      <th className="py-4 px-6 text-sm font-display font-bold text-teal-900 w-[38%]">
                        GigNest (Hyperlocal)
                      </th>
                      <th className="py-4 px-6 text-sm font-display font-semibold text-slate-500 w-[37%]">
                        Global Marketplaces (Fiverr / Upwork)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.dimension} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-6 font-semibold text-slate-900">{row.dimension}</td>
                        <td className="py-4 px-6 text-slate-800">
                          <span className="inline-flex items-start gap-2.5">
                            <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                            <span>{row.gignest}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-500">
                          <span className="inline-flex items-start gap-2.5">
                            <X className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            <span>{row.global}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Live Neighborhood Hubs Snapshot */}
        <section id="local-hubs" className="border-t border-slate-200 bg-white py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-amber-700">Live neighborhood directory</p>
                <h2 className="mt-1.5 font-display font-bold text-3xl text-slate-950 tracking-tight">
                  See who is already building in {selectedCity}
                </h2>
              </div>

              <div
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto"
                role="tablist"
                aria-label="Choose city"
              >
                {CITY_NAMES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    role="tab"
                    aria-selected={selectedCity === city}
                    onClick={() => setSelectedCity(city)}
                    className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCity === city
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Local Freelancers Preview */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-[#F9FAFB]">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <h3 className="font-display font-bold text-lg text-slate-950">
                    Verified student talent in {selectedCity}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onStartAuth("business")}
                    className="text-sm font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Hire locally
                  </button>
                </div>

                <div className="divide-y divide-slate-200">
                  {cityFreelancers.map((fl) => {
                    const trust = getFreelancerTrustScore(fl);
                    const avgPractice = getFreelancerAvgPracticeScore(fl);
                    return (
                      <div key={fl.id} className="py-4 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-950 truncate">{fl.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {fl.primarySkill} · {fl.area}, {fl.city}
                          </p>
                          <p className="text-xs text-slate-600 mt-1.5">
                            {fl.certificates.length > 0 ? "Skill Certified" : "Training"} · Nest
                            Avg <span className="font-mono tabular-nums">{avgPractice}/100</span> ·
                            From <span className="font-mono tabular-nums">{formatINR(fl.startingPrice)}</span>
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-lg font-semibold text-teal-800 tabular-nums">
                            {trust}
                          </p>
                          <p className="text-[11px] text-slate-500">Trust Score</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Open Local Projects Preview */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-[#F9FAFB]">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <h3 className="font-display font-bold text-lg text-slate-950">
                    Open local briefs in {selectedCity}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onStartAuth("freelancer")}
                    className="text-sm font-semibold text-amber-700 hover:text-amber-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Start training
                  </button>
                </div>

                <div className="divide-y divide-slate-200">
                  {cityProjects.map((proj) => (
                    <div key={proj.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-950">{proj.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {proj.businessName} · {proj.area}, {proj.city} · {proj.skill}
                        </p>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                          {proj.description}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                          {formatINR(proj.budgetMin)}–{formatINR(proj.budgetMax)}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{proj.deadline}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Dual Conversion Banner */}
            <div className="mt-12 rounded-2xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                  Ready to step out of the cold-start trap?
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-300">
                  Start as a student freelancer to test your craft in The Nest, or sign in as a
                  local shop owner to browse vetted talent two blocks away.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onStartAuth("freelancer")}
                  className="px-5 py-3 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  I'm a Freelancer
                </button>
                <button
                  type="button"
                  onClick={() => onStartAuth("business")}
                  className="px-5 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-600 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  I'm a Business
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <BrandLogo size="sm" />
          <p className="text-xs sm:text-sm text-slate-500">
            GigNest · Hyperlocal freelance marketplace for student talent and neighborhood businesses
          </p>
        </div>
      </footer>
    </div>
  );
};
