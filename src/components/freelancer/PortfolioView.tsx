import React, { useState } from "react";
import {
  Award,
  Check,
  Copy,
  ExternalLink,
  FolderKanban,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  formatINR,
  getFreelancerAvgPracticeScore,
  getFreelancerTrustScore,
} from "../../data/seedData";
import type { FreelancerProfile, FreelancerTab } from "../../types";

interface PortfolioViewProps {
  profile: FreelancerProfile;
  onNavigate: (tab: FreelancerTab) => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({ profile, onNavigate }) => {
  const [copied, setCopied] = useState(false);
  const [publicPreview, setPublicPreview] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const trustScore = getFreelancerTrustScore(profile);
  const avgPractice = getFreelancerAvgPracticeScore(profile);
  const slug = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const shareUrl = `https://gignest.local/p/${slug}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="space-y-8">
      {/* Shareable Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-800">
            {publicPreview ? "Public Client Preview" : "Shareable Freelancer Portfolio"}
          </p>
          <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            {profile.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-teal-700" />
              {profile.area}, {profile.city}
            </span>
            <span aria-hidden="true">·</span>
            <span>{profile.primarySkill}</span>
            <span aria-hidden="true">·</span>
            <span>Starting at {formatINR(profile.startingPrice)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setPublicPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {publicPreview ? "Exit Public Preview" : "Preview as Client"}
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied {shareUrl}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Share Portfolio Link
              </>
            )}
          </button>
        </div>
      </div>

      {/* Share URL & Trust Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-200">
        <div className="pt-0">
          <p className="text-xs text-slate-500">GigNest Trust Score</p>
          <p className="mt-1 font-mono text-3xl font-bold text-teal-800 tabular-nums">
            {trustScore}
            <span className="text-sm font-normal text-slate-400">/99</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Verified test + AI practice + local jobs
          </p>
        </div>

        <div className="pt-4 md:pt-0 md:pl-6">
          <p className="text-xs text-slate-500">Verified Skill Certificates</p>
          {profile.certificates.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No skill certificate yet</p>
          ) : (
            <div className="mt-1.5 space-y-1">
              {profile.certificates.map((c) => (
                <p key={c.id} className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {c.skill} ({c.score}%) · <span className="font-mono text-xs text-slate-500">{c.id}</span>
                  </span>
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 md:pt-0 md:pl-6">
          <p className="text-xs text-slate-500">AI Practice Average</p>
          <p className="mt-1 font-mono text-3xl font-bold text-slate-950 tabular-nums">
            {avgPractice ? `${avgPractice}/100` : "—"}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono truncate">{shareUrl}</p>
        </div>
      </div>

      {/* Portfolio Projects Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display font-bold text-xl text-slate-950">
            Verified Projects ({profile.portfolio.length})
          </h2>
          {!publicPreview && (
            <button
              type="button"
              onClick={() => onNavigate("the-nest")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Add project via The Nest
            </button>
          )}
        </div>

        {profile.portfolio.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <FolderKanban className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="mt-3 font-display font-bold text-lg text-slate-950">
              Your portfolio builds itself in The Nest
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              Complete mock neighborhood briefs with our AI Client Bot. Every finished project is
              verified and published here automatically so local businesses can trust your work.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("the-nest")}
              className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer"
            >
              Start First Practice Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {profile.portfolio.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
              >
                {item.coverImage && !failedImages[item.id] ? (
                  <div className="h-44 bg-slate-100 border-b border-slate-200 overflow-hidden">
                    <img
                      src={item.coverImage}
                      alt={`${item.title} deliverable preview`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-32 bg-gradient-to-br from-slate-50 via-amber-50/50 to-teal-50/70 border-b border-slate-200 p-5 flex flex-col justify-between">
                    <span className="text-xs font-semibold text-teal-800">{item.skill}</span>
                    <p className="font-display font-bold text-lg text-slate-900 truncate">
                      {item.businessName}
                    </p>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {item.isAiVerified ? "AI-Verified Practice Project" : "Local Client Project"}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {item.completedDate}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display font-bold text-xl text-slate-950">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.businessName} · {item.neighborhood}, {item.city}
                    </p>

                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.summary}</p>

                    <blockquote className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 italic">
                      “{item.clientQuote}” — {item.clientName}
                    </blockquote>
                  </div>

                  <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-slate-500">Communication</p>
                      <p className="font-mono font-semibold text-slate-950 tabular-nums mt-0.5">
                        {item.communicationScore}/100
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Quality</p>
                      <p className="font-mono font-semibold text-slate-950 tabular-nums mt-0.5">
                        {item.qualityScore}/100
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Timeliness</p>
                      <p className="font-mono font-semibold text-slate-950 tabular-nums mt-0.5">
                        {item.timelinessScore}/100
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
