import React from "react";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Compass,
  Download,
  FolderKanban,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  formatINR,
  getFreelancerAvgPracticeScore,
  getFreelancerTrustScore,
} from "../../data/seedData";
import { downloadCertificatePng } from "../../utils/certificateCanvas";
import type {
  DirectOffer,
  FreelancerProfile,
  FreelancerTab,
  LocalProject,
  ProjectApplication,
} from "../../types";

interface FreelancerDashboardProps {
  profile: FreelancerProfile;
  applications: ProjectApplication[];
  offers: DirectOffer[];
  projects: LocalProject[];
  isTakeFlightUnlocked: boolean;
  onNavigate: (tab: FreelancerTab) => void;
  onAcceptOffer: (offerId: string) => void;
}

export const FreelancerDashboard: React.FC<FreelancerDashboardProps> = ({
  profile,
  applications,
  offers,
  projects,
  isTakeFlightUnlocked,
  onNavigate,
  onAcceptOffer,
}) => {
  const trustScore = getFreelancerTrustScore(profile);
  const avgPractice = getFreelancerAvgPracticeScore(profile);
  const highestCert =
    profile.certificates.length > 0
      ? Math.max(...profile.certificates.map((c) => c.score))
      : 0;
  const hasCert = profile.certificates.length > 0;
  const practiceCount = profile.portfolio.length;
  const localProjectsInCity = projects.filter((p) => p.city === profile.city).length;

  return (
    <div className="space-y-8">
      {/* Greeting & Trust Score Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold text-teal-800">
            {profile.area}, {profile.city} · {profile.primarySkill}
          </p>
          <h1 className="mt-1.5 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            Welcome back, {profile.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {isTakeFlightUnlocked
              ? `Your training is complete. ${localProjectsInCity} local projects are open in ${profile.city} on Take Flight.`
              : "Pass one timed skill test and complete two practice projects in The Nest to unlock local paid projects."}
          </p>
        </div>

        <div className="flex items-center gap-6 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-8 shrink-0">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-800">
              <ShieldCheck className="w-4 h-4" />
              <span>Trust Score</span>
            </div>
            <p className="mt-1 font-mono text-4xl font-bold text-slate-950 tabular-nums">
              {trustScore}
              <span className="text-base font-normal text-slate-400">/99</span>
            </p>
          </div>
          <div className="text-xs text-slate-600 space-y-1">
            <p>
              Test: <span className="font-mono font-semibold text-slate-900 tabular-nums">{highestCert}%</span>
            </p>
            <p>
              Nest Avg: <span className="font-mono font-semibold text-slate-900 tabular-nums">{avgPractice || "—"}{avgPractice ? "/100" : ""}</span>
            </p>
            <p>
              Local Jobs: <span className="font-mono font-semibold text-slate-900 tabular-nums">{profile.completedLocalJobs}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 4 Key Metrics Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500">Certificates Earned</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {profile.certificates.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {hasCert ? `Top score ${highestCert}%` : "Pass with 70%+"}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Nest Practice Projects</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-amber-600 tabular-nums">
            {practiceCount}
            <span className="text-sm font-normal text-slate-400"> / 2 min</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {practiceCount >= 2 ? "Ready for Take Flight" : `${2 - practiceCount} more to unlock jobs`}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Active Applications</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {applications.length + offers.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {offers.length > 0 ? `${offers.length} direct offer received` : "Local proposals sent"}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Local Earnings (Demo)</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-teal-800 tabular-nums">
            {formatINR(profile.earnings)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {profile.completedLocalJobs} local jobs completed
          </p>
        </div>
      </div>

      {/* Launch Readiness Checklist */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-950">
              Path to your first local client
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete steps 1 and 2 to unlock real neighborhood projects on Take Flight.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-teal-800 tabular-nums">
            {[hasCert, practiceCount >= 2, applications.length > 0 || offers.some((o) => o.status === "accepted")].filter(Boolean).length}/3 complete
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {/* Step 1 */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {hasCert ? (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  01. Pass a timed 10-question Skill Test (70%+)
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {hasCert
                    ? `Certified in ${profile.certificates.map((c) => `${c.skill} (${c.score}%)`).join(", ")}.`
                    : "Earn your downloadable GigNest Skill Certificate with a unique verification ID."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("skill-test")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer ${
                hasCert
                  ? "text-slate-700 bg-slate-100 hover:bg-slate-200"
                  : "text-white bg-amber-600 hover:bg-amber-700"
              }`}
            >
              {hasCert ? "View Certificate" : "Take Skill Test"}
            </button>
          </div>

          {/* Step 2 */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {practiceCount >= 2 ? (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  02. Finish 2 AI Client Practice Projects in The Nest ({Math.min(practiceCount, 2)}/2)
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Practice handling client questions and revisions risk-free. Each project adds an
                  AI-verified piece to your portfolio.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("the-nest")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer ${
                practiceCount >= 2
                  ? "text-slate-700 bg-slate-100 hover:bg-slate-200"
                  : "text-white bg-amber-600 hover:bg-amber-700"
              }`}
            >
              {practiceCount >= 2 ? "Practice More" : "Enter The Nest"}
            </button>
          </div>

          {/* Step 3 */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {isTakeFlightUnlocked ? (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-950">
                  03. Apply to local projects in {profile.city} on Take Flight
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isTakeFlightUnlocked
                    ? `Unlocked! Browse ${localProjectsInCity} neighborhood projects in ${profile.city}.`
                    : "Unlocks automatically after completing Steps 01 and 02."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("take-flight")}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer ${
                isTakeFlightUnlocked
                  ? "text-white bg-teal-700 hover:bg-teal-800"
                  : "text-slate-600 bg-slate-100 hover:bg-slate-200"
              }`}
            >
              <span>{isTakeFlightUnlocked ? "Browse Local Jobs" : "Check Status"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Incoming Business Offers (if any) */}
      {offers.length > 0 && (
        <section className="bg-white border border-teal-200 rounded-2xl p-6">
          <h2 className="font-display font-bold text-lg text-slate-950">
            Direct Offers from Local Businesses
          </h2>
          <div className="mt-4 divide-y divide-slate-200">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-sm text-slate-950">{offer.projectTitle}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    From {offer.businessName} · Sent {offer.sentAt} ·{" "}
                    <span className="font-mono font-semibold text-teal-800 tabular-nums">
                      {formatINR(offer.amount)}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5">{offer.note}</p>
                </div>
                {offer.status === "accepted" ? (
                  <span className="text-xs font-semibold text-teal-800 whitespace-nowrap shrink-0">
                    Offer Accepted
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAcceptOffer(offer.id)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Accept Offer ({formatINR(offer.amount)})
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Two-Column Detail Grid: Certificates + Recent Practice / Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Certificates */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <h2 className="font-display font-bold text-lg text-slate-950">Your Certificates</h2>
            <button
              type="button"
              onClick={() => onNavigate("skill-test")}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer whitespace-nowrap"
            >
              Take a test
            </button>
          </div>

          {profile.certificates.length === 0 ? (
            <div className="py-8 text-center">
              <Award className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="mt-2 text-sm font-medium text-slate-800">No certificates earned yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Score 70% or higher on a 10-question timed skill test to earn your first badge.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("skill-test")}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
              >
                Start {profile.primarySkill} Test
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {profile.certificates.map((cert) => (
                <div key={cert.id} className="py-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950">{cert.skill}</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      {cert.id} · Score {cert.score}% · {cert.issuedDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadCertificatePng(cert)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PNG
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Practice History & Applications */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <h2 className="font-display font-bold text-lg text-slate-950">
              Practice & Applications
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("portfolio")}
              className="text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
            >
              View portfolio
            </button>
          </div>

          {profile.portfolio.length === 0 && applications.length === 0 ? (
            <div className="py-8 text-center">
              <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="mt-2 text-sm font-medium text-slate-800">No practice projects yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Complete a mock local client project in The Nest to populate your portfolio.
              </p>
              <button
                type="button"
                onClick={() => onNavigate("the-nest")}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors cursor-pointer"
              >
                Enter The Nest
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {profile.portfolio.map((item) => (
                <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      AI-Verified Practice · {item.businessName} · {item.completedDate}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-teal-800 tabular-nums shrink-0">
                    {item.overallScore}/100
                  </span>
                </div>
              ))}
              {applications.map((app) => {
                const proj = projects.find((p) => p.id === app.projectId);
                return (
                  <div key={app.id} className="py-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-950 truncate">
                        {proj?.title || "Local Project"}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Application · {proj?.businessName} · Proposed {formatINR(app.proposedRate)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        app.status === "hired" ? "text-teal-700" : "text-amber-700"
                      }`}
                    >
                      {app.status === "hired" ? "Hired" : "Pending"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Quick Shortcuts Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("the-nest")}
          className="p-5 bg-white border border-slate-200 hover:border-amber-400 rounded-2xl text-left transition-colors cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-amber-600" />
          <p className="mt-2.5 font-display font-bold text-base text-slate-950">The Nest</p>
          <p className="mt-1 text-xs text-slate-600">
            Rehearse client scoping & revisions with AI local business owners.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("portfolio")}
          className="p-5 bg-white border border-slate-200 hover:border-teal-500 rounded-2xl text-left transition-colors cursor-pointer"
        >
          <FolderKanban className="w-5 h-5 text-teal-700" />
          <p className="mt-2.5 font-display font-bold text-base text-slate-950">
            Shareable Portfolio
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Review your AI-verified projects and share your link with local clients.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("take-flight")}
          className="p-5 bg-white border border-slate-200 hover:border-teal-500 rounded-2xl text-left transition-colors cursor-pointer"
        >
          <Compass className="w-5 h-5 text-teal-700" />
          <p className="mt-2.5 font-display font-bold text-base text-slate-950">Take Flight</p>
          <p className="mt-1 text-xs text-slate-600">
            {isTakeFlightUnlocked
              ? `Browse ${localProjectsInCity} paid local gigs in ${profile.city}.`
              : "Complete skill test + 2 Nest projects to unlock paid local gigs."}
          </p>
        </button>
      </div>
    </div>
  );
};
