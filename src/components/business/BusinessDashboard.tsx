import React from "react";
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  MessageSquare,
  PlusCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { formatINR } from "../../data/seedData";
import type {
  ActiveSession,
  BusinessTab,
  DirectOffer,
  LocalProject,
  ProjectApplication,
} from "../../types";

interface BusinessDashboardProps {
  session: ActiveSession;
  projects: LocalProject[];
  applications: ProjectApplication[];
  offers: DirectOffer[];
  onNavigate: (tab: BusinessTab) => void;
  onHireApplicant: (applicationId: string) => void;
  onMessageFreelancer: (freelancerId: string) => void;
}

export const BusinessDashboard: React.FC<BusinessDashboardProps> = ({
  session,
  projects,
  applications,
  offers,
  onNavigate,
  onHireApplicant,
  onMessageFreelancer,
}) => {
  const myProjects = projects.filter(
    (p) => p.isPostedByCurrentUser || p.businessName === session.businessName
  );
  const myProjectIds = new Set(myProjects.map((p) => p.id));
  const myApplications = applications.filter((a) => myProjectIds.has(a.projectId));

  const hiredApplications = myApplications.filter((a) => a.status === "hired");
  const myOffers = offers.filter((o) => o.businessName === session.businessName);
  const totalHired = hiredApplications.length + myOffers.length;
  const totalCommitted =
    hiredApplications.reduce((sum, a) => sum + a.proposedRate, 0) +
    myOffers.reduce((sum, o) => sum + o.amount, 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold text-teal-800 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {session.area}, {session.city} · Local Business Hub
          </p>
          <h1 className="mt-1.5 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            {session.businessName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-xl">
            Manage your neighborhood briefs, review verified student applicants, and hire skilled
            freelancers right around the corner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate("browse-talent")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Users className="w-4 h-4" />
            Browse Local Talent
          </button>
          <button
            type="button"
            onClick={() => onNavigate("post-project")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            Post a Project
          </button>
        </div>
      </div>

      {/* 4 Metrics Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500">Posted Projects</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {myProjects.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active in {session.city}</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Local Applicants</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-amber-600 tabular-nums">
            {myApplications.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Skill-tested & trained</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Hired / Offered</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-teal-800 tabular-nums">
            {totalHired}
          </p>
          <p className="mt-1 text-xs text-slate-500">Neighborhood freelancers</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Committed Budget</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {formatINR(totalCommitted)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Affordable local rates</p>
        </div>
      </div>

      {/* Posted Projects & Applicants */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-950">
              Your Posted Projects & Applicants
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every applicant includes a verified GigNest Trust Score and AI-practiced portfolio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("post-project")}
            className="text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer whitespace-nowrap"
          >
            + New project
          </button>
        </div>

        {myProjects.length === 0 ? (
          <div className="py-10 text-center">
            <Briefcase className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="mt-2.5 font-display font-bold text-base text-slate-900">
              No projects posted yet
            </p>
            <p className="mt-1 text-xs text-slate-600 max-w-sm mx-auto">
              Post a neighborhood project in under a minute and connect with verified student
              freelancers in {session.area}, {session.city}.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("post-project")}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              Post Your First Project
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {myProjects.map((proj) => {
              const projApps = applications.filter((a) => a.projectId === proj.id);
              return (
                <div key={proj.id} className="py-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {proj.skill} · {proj.area}, {proj.city} · Posted {proj.postedAt}
                      </p>
                      <h3 className="mt-1 font-display font-bold text-lg text-slate-950">
                        {proj.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 max-w-2xl">{proj.description}</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="font-mono text-sm font-bold text-slate-950 tabular-nums">
                        {formatINR(proj.budgetMin)}–{formatINR(proj.budgetMax)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Deadline: {proj.deadline} · {projApps.length} applicant
                        {projApps.length === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>

                  {projApps.length > 0 && (
                    <div className="bg-[#F9FAFB] border border-slate-200 rounded-xl divide-y divide-slate-200">
                      {projApps.map((app) => (
                        <div
                          key={app.id}
                          className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                              <span className="font-bold text-sm text-slate-950">
                                {app.freelancerName}
                              </span>
                              <span className="text-slate-500">
                                {app.freelancerArea}, {app.freelancerCity}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono font-semibold text-teal-800 tabular-nums">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Trust {app.freelancerTrustScore}/99
                              </span>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                                Quote {formatINR(app.proposedRate)}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                              “{app.pitch}”
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onMessageFreelancer(app.freelancerId)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              Message
                            </button>
                            {app.status === "hired" ? (
                              <span className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-teal-800">
                                <CheckCircle2 className="w-4 h-4" />
                                Hired
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onHireApplicant(app.id)}
                                className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                              >
                                Hire Now
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Hired & Offered Freelancers Roster */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-lg text-slate-950">
            Hired Freelancers & Active Offers
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("browse-talent")}
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer whitespace-nowrap"
          >
            Find more talent
          </button>
        </div>

        {totalHired === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-slate-800">No freelancers hired yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Approve an applicant above or browse local talent in {session.city} to send a direct
              offer.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {hiredApplications.map((app) => {
              const proj = projects.find((p) => p.id === app.projectId);
              return (
                <div
                  key={app.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-950">{app.freelancerName}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {proj?.title} · {app.freelancerArea}, {app.freelancerCity} · Agreed{" "}
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatINR(app.proposedRate)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-teal-800">Hired via Brief</span>
                    <button
                      type="button"
                      onClick={() => onMessageFreelancer(app.freelancerId)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Open Chat
                    </button>
                  </div>
                </div>
              );
            })}

            {myOffers.map((offer) => (
              <div
                key={offer.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-slate-950">{offer.freelancerName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {offer.projectTitle} · Direct Offer{" "}
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatINR(offer.amount)}
                    </span>{" "}
                    · {offer.sentAt}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-semibold ${
                      offer.status === "accepted" ? "text-teal-800" : "text-amber-700"
                    }`}
                  >
                    {offer.status === "accepted" ? "Offer Accepted" : "Offer Sent"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onMessageFreelancer(offer.freelancerId)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    Open Chat
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
