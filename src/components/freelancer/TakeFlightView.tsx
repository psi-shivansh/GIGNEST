import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { CITIES_AND_AREAS, CITY_NAMES, formatINR, SKILLS } from "../../data/seedData";
import type {
  CityName,
  FreelancerProfile,
  FreelancerTab,
  LocalProject,
  ProjectApplication,
  SkillType,
} from "../../types";

interface TakeFlightViewProps {
  profile: FreelancerProfile;
  projects: LocalProject[];
  applications: ProjectApplication[];
  isUnlocked: boolean;
  onApply: (projectId: string, pitch: string, proposedRate: number) => void;
  onNavigate: (tab: FreelancerTab) => void;
}

export const TakeFlightView: React.FC<TakeFlightViewProps> = ({
  profile,
  projects,
  applications,
  isUnlocked,
  onApply,
  onNavigate,
}) => {
  const [cityFilter, setCityFilter] = useState<CityName | "All">(profile.city);
  const [areaFilter, setAreaFilter] = useState<string>("All");
  const [skillFilter, setSkillFilter] = useState<SkillType | "All">("All");
  const [applyingProject, setApplyingProject] = useState<LocalProject | null>(null);
  const [pitch, setPitch] = useState("");
  const [proposedRate, setProposedRate] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);

  const hasCert = profile.certificates.length > 0;
  const practiceCount = profile.portfolio.length;

  const appliedIds = new Set(applications.map((a) => a.projectId));

  // Locked Gate State
  if (!isUnlocked) {
    const teaserProjects = projects.filter((p) => p.city === profile.city).slice(0, 3);
    return (
      <div className="space-y-8">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-700" />
            </div>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-amber-700">
                Take Flight · Local Job Board Locked
              </p>
              <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
                Finish your training to unlock real local projects
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Local business owners trust GigNest because every applicant has proven their craft
                and practiced client communication first. Complete these two steps to unlock{" "}
                <strong className="font-semibold text-slate-900">Take Flight</strong>:
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl border border-slate-200 bg-[#F9FAFB] flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                {hasCert ? (
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                ) : (
                  <Award className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    1. Pass a Skill Test (70%+)
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {hasCert
                      ? `Completed — certified in ${profile.certificates[0].skill} (${profile.certificates[0].score}%).`
                      : "Take a 10-question timed exam and earn your certificate."}
                  </p>
                </div>
              </div>
              {!hasCert && (
                <button
                  type="button"
                  onClick={() => onNavigate("skill-test")}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
                >
                  Take Skill Test
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-[#F9FAFB] flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                {practiceCount >= 2 ? (
                  <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                ) : (
                  <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    2. Complete 2 Practice Projects in The Nest ({Math.min(practiceCount, 2)}/2)
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {practiceCount >= 2
                      ? "Completed — your AI-verified starter portfolio is ready."
                      : `Complete ${2 - practiceCount} more AI client rehearsal${2 - practiceCount === 1 ? "" : "s"} to unlock.`}
                  </p>
                </div>
              </div>
              {practiceCount < 2 && (
                <button
                  type="button"
                  onClick={() => onNavigate("the-nest")}
                  className="self-start inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
                >
                  Enter The Nest
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Locked Preview of Nearby Projects */}
        <section className="space-y-3">
          <p className="text-xs font-semibold text-slate-500">
            Waiting for you in {profile.city} once unlocked ({teaserProjects.length} nearby briefs)
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 opacity-60 pointer-events-none select-none">
            {teaserProjects.map((proj) => (
              <div key={proj.id} className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs text-slate-500">
                  {proj.area}, {proj.city} · {proj.skill}
                </p>
                <h3 className="mt-1.5 font-display font-bold text-base text-slate-900">
                  {proj.title}
                </h3>
                <p className="mt-2 font-mono text-sm font-semibold text-teal-800 tabular-nums">
                  {formatINR(proj.budgetMin)}–{formatINR(proj.budgetMax)} · {proj.deadline}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Unlocked Local Job Board
  const areasForCity = cityFilter === "All" ? [] : CITIES_AND_AREAS[cityFilter];

  const filteredProjects = projects
    .filter((p) => {
      if (cityFilter !== "All" && p.city !== cityFilter) return false;
      if (areaFilter !== "All" && p.area !== areaFilter) return false;
      if (skillFilter !== "All" && p.skill !== skillFilter) return false;
      return true;
    })
    .sort((a, b) => {
      // Prioritize exact neighborhood matches first!
      const aExact = a.city === profile.city && a.area === profile.area ? 1 : 0;
      const bExact = b.city === profile.city && b.area === profile.area ? 1 : 0;
      return bExact - aExact;
    });

  const openApplyModal = (proj: LocalProject) => {
    setApplyingProject(proj);
    setProposedRate(String(Math.round((proj.budgetMin + proj.budgetMax) / 2)));
    setPitch(
      `Hi ${proj.businessOwner}! I'm based nearby in ${profile.area}, ${profile.city}, certified in ${profile.certificates[0]?.skill || profile.primarySkill}, and have ${profile.portfolio.length} AI-verified projects in my portfolio. I'd love to help ${proj.businessName} with this project within ${proj.deadline}.`
    );
    setFormError(null);
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingProject) return;
    const rate = Number(proposedRate);
    if (!rate || rate <= 0) {
      setFormError("Please enter a valid project quote.");
      return;
    }
    if (pitch.trim().length < 20) {
      setFormError("Please write a brief note (at least 20 characters) introducing yourself.");
      return;
    }
    onApply(applyingProject.id, pitch.trim(), rate);
    setApplyingProject(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-800 inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            Take Flight · Unlocked Local Job Board
          </p>
          <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            Neighborhood projects near {profile.area}, {profile.city}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Same-area matches appear first so you can meet shop owners nearby and deliver faster.
          </p>
        </div>
        <p className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
          {filteredProjects.length} matching project{filteredProjects.length === 1 ? "" : "s"}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="tf-city" className="block text-[11px] font-semibold text-slate-500 mb-1">
            City
          </label>
          <select
            id="tf-city"
            value={cityFilter}
            onChange={(e) => {
              setCityFilter(e.target.value as CityName | "All");
              setAreaFilter("All");
            }}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="All">All Cities</option>
            {CITY_NAMES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tf-area" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Neighborhood / Area
          </label>
          <select
            id="tf-area"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            disabled={cityFilter === "All"}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-400"
          >
            <option value="All">All Neighborhoods</option>
            {areasForCity.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tf-skill" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Skill Needed
          </label>
          <select
            id="tf-skill"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value as SkillType | "All")}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="All">All Skills</option>
            {SKILLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects Feed */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="font-display font-bold text-lg text-slate-900">
            No open projects match these filters
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Try widening your neighborhood or skill filter to see more nearby briefs.
          </p>
          <button
            type="button"
            onClick={() => {
              setCityFilter("All");
              setAreaFilter("All");
              setSkillFilter("All");
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((proj) => {
            const isSameArea = proj.city === profile.city && proj.area === profile.area;
            const hasApplied = appliedIds.has(proj.id);

            return (
              <article
                key={proj.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                      <MapPin className="w-3.5 h-3.5" />
                      {proj.area}, {proj.city}
                    </span>
                    {isSameArea && (
                      <>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-semibold text-amber-700">Right in your area</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-600">{proj.skill}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-500">{proj.postedAt}</span>
                  </div>

                  <h2 className="mt-2 font-display font-bold text-xl text-slate-950">
                    {proj.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Posted by <strong className="text-slate-700">{proj.businessName}</strong> (
                    {proj.businessOwner})
                  </p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-3xl">
                    {proj.description}
                  </p>
                </div>

                <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                  <div className="lg:text-right">
                    <p className="font-mono text-lg font-bold text-slate-950 tabular-nums">
                      {formatINR(proj.budgetMin)}–{formatINR(proj.budgetMax)}
                    </p>
                    <p className="text-xs text-slate-500">Deadline: {proj.deadline}</p>
                  </div>

                  {hasApplied ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                      <CheckCircle2 className="w-4 h-4" />
                      Application Sent
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openApplyModal(proj)}
                      className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Apply Locally
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Apply Modal */}
      {applyingProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-800">
                  {applyingProject.businessName} · {applyingProject.area}, {applyingProject.city}
                </p>
                <h2 id="apply-modal-title" className="mt-1 font-display font-bold text-xl text-slate-950">
                  Apply for {applyingProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApplyingProject(null)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div>
                <label htmlFor="apply-rate" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Your Proposed Fixed Price (₹) — Budget {formatINR(applyingProject.budgetMin)}–
                  {formatINR(applyingProject.budgetMax)}
                </label>
                <input
                  id="apply-rate"
                  type="number"
                  min={500}
                  max={50000}
                  value={proposedRate}
                  onChange={(e) => setProposedRate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label htmlFor="apply-pitch" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Intro Note (your Certificate, Trust Score & AI Portfolio attach automatically)
                </label>
                <textarea
                  id="apply-pitch"
                  rows={4}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingProject(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-950 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
