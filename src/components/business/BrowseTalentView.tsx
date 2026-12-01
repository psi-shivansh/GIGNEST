import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  Eye,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CITIES_AND_AREAS,
  CITY_NAMES,
  formatINR,
  getFreelancerAvgPracticeScore,
  getFreelancerTrustScore,
  SKILLS,
} from "../../data/seedData";
import type {
  ActiveSession,
  CityName,
  DirectOffer,
  FreelancerProfile,
  LocalProject,
  SkillType,
} from "../../types";

interface BrowseTalentViewProps {
  session: ActiveSession;
  freelancers: FreelancerProfile[];
  myProjects: LocalProject[];
  sentOffers: DirectOffer[];
  onSendOffer: (offer: Omit<DirectOffer, "id" | "sentAt" | "status">) => void;
  onMessageFreelancer: (freelancerId: string) => void;
}

export const BrowseTalentView: React.FC<BrowseTalentViewProps> = ({
  session,
  freelancers,
  myProjects,
  sentOffers,
  onSendOffer,
  onMessageFreelancer,
}) => {
  const [cityFilter, setCityFilter] = useState<CityName | "All">(session.city);
  const [areaFilter, setAreaFilter] = useState<string>("All");
  const [skillFilter, setSkillFilter] = useState<SkillType | "All">("All");
  const [certifiedOnly, setCertifiedOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(6000);

  const [previewFreelancer, setPreviewFreelancer] = useState<FreelancerProfile | null>(null);
  const [offerTarget, setOfferTarget] = useState<FreelancerProfile | null>(null);
  const [offerProjectTitle, setOfferProjectTitle] = useState("");
  const [offerAmount, setOfferAmount] = useState("");
  const [offerNote, setOfferNote] = useState("");
  const [offerError, setOfferError] = useState<string | null>(null);

  const areasForCity = cityFilter === "All" ? [] : CITIES_AND_AREAS[cityFilter];

  const filtered = freelancers
    .filter((f) => {
      if (cityFilter !== "All" && f.city !== cityFilter) return false;
      if (areaFilter !== "All" && f.area !== areaFilter) return false;
      if (skillFilter !== "All" && f.primarySkill !== skillFilter) return false;
      if (certifiedOnly && f.certificates.length === 0) return false;
      if (f.startingPrice > maxPrice) return false;
      return true;
    })
    .sort((a, b) => {
      // Exact area match first, then Trust Score
      const aLocal = a.city === session.city && a.area === session.area ? 1 : 0;
      const bLocal = b.city === session.city && b.area === session.area ? 1 : 0;
      if (bLocal !== aLocal) return bLocal - aLocal;
      return getFreelancerTrustScore(b) - getFreelancerTrustScore(a);
    });

  const openOfferModal = (fl: FreelancerProfile) => {
    setOfferTarget(fl);
    setOfferProjectTitle(
      myProjects[0]?.title || `${fl.primarySkill} Support for ${session.businessName}`
    );
    setOfferAmount(String(fl.startingPrice + 500));
    setOfferNote(
      `Hi ${fl.name.split(" ")[0]}! We loved your AI-verified portfolio and noticed you're right in ${fl.area}. Would you like to team up with ${session.businessName} on this project?`
    );
    setOfferError(null);
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTarget) return;
    const amt = Number(offerAmount);
    if (!offerProjectTitle.trim()) {
      setOfferError("Please specify a project title for your offer.");
      return;
    }
    if (!amt || amt <= 0) {
      setOfferError("Please enter a valid offer amount.");
      return;
    }
    onSendOffer({
      projectTitle: offerProjectTitle.trim(),
      businessName: session.businessName,
      freelancerId: offerTarget.id,
      freelancerName: offerTarget.name,
      amount: amt,
      note: offerNote.trim() || `Direct local offer from ${session.businessName}.`,
    });
    setOfferTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-teal-800">Hyperlocal Talent Directory</p>
          <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            Hire vetted student freelancers near {session.area}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Filter by neighborhood, skill certification, AI practice score, and affordable local
            rates.
          </p>
        </div>
        <p className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
          {filtered.length} freelancer{filtered.length === 1 ? "" : "s"} found
        </p>
      </div>

      {/* Filters Panel */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label htmlFor="bt-city" className="block text-[11px] font-semibold text-slate-500 mb-1">
            City
          </label>
          <select
            id="bt-city"
            value={cityFilter}
            onChange={(e) => {
              setCityFilter(e.target.value as CityName | "All");
              setAreaFilter("All");
            }}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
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
          <label htmlFor="bt-area" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Neighborhood
          </label>
          <select
            id="bt-area"
            value={areaFilter}
            onChange={(e) => setAreaFilter(e.target.value)}
            disabled={cityFilter === "All"}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:bg-slate-50 disabled:text-slate-400"
          >
            <option value="All">All Areas</option>
            {areasForCity.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bt-skill" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Skill
          </label>
          <select
            id="bt-skill"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value as SkillType | "All")}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="All">All Skills</option>
            {SKILLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bt-price" className="block text-[11px] font-semibold text-slate-500 mb-1">
            Max Starting Price:{" "}
            <span className="font-mono text-slate-900 tabular-nums">{formatINR(maxPrice)}</span>
          </label>
          <input
            id="bt-price"
            type="range"
            min={1500}
            max={6000}
            step={250}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-teal-700 cursor-pointer my-2"
          />
        </div>

        <label className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={certifiedOnly}
            onChange={(e) => setCertifiedOnly(e.target.checked)}
            className="rounded accent-teal-700 w-4 h-4"
          />
          <span>Certified Only</span>
        </label>
      </div>

      {/* Freelancer Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <p className="font-display font-bold text-lg text-slate-900">
            No local freelancers match those filters
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Broaden your city, area, or price filter to discover more neighborhood talent.
          </p>
          <button
            type="button"
            onClick={() => {
              setCityFilter("All");
              setAreaFilter("All");
              setSkillFilter("All");
              setCertifiedOnly(false);
              setMaxPrice(6000);
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-lg cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((fl) => {
            const trust = getFreelancerTrustScore(fl);
            const avgPractice = getFreelancerAvgPracticeScore(fl);
            const isSameArea = fl.city === session.city && fl.area === session.area;
            const latestProject = fl.portfolio[0];
            const alreadyOffered = sentOffers.some((o) => o.freelancerId === fl.id);

            return (
              <article
                key={fl.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  {/* Top Identity Row */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                          <MapPin className="w-3.5 h-3.5" />
                          {fl.area}, {fl.city}
                        </span>
                        {isSameArea && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="font-semibold text-amber-700">Same area</span>
                          </>
                        )}
                        {fl.isCurrentUser && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="font-semibold text-slate-900">Your Student Profile</span>
                          </>
                        )}
                      </div>

                      <h2 className="mt-1.5 font-display font-bold text-xl text-slate-950 truncate">
                        {fl.name}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">{fl.schoolOrBio}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 text-teal-800 font-mono text-2xl font-bold tabular-nums">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{trust}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">Trust Score</p>
                    </div>
                  </div>

                  {/* Verified Proof Line */}
                  <div className="mt-4 py-3 border-y border-slate-200 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-slate-500">Certification</p>
                      <p className="mt-0.5 font-semibold text-slate-900 truncate">
                        {fl.certificates.length > 0
                          ? `${fl.certificates[0].skill} (${fl.certificates[0].score}%)`
                          : "In training"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">AI Nest Score</p>
                      <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                        {avgPractice ? `${avgPractice}/100` : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Starting Rate</p>
                      <p className="mt-0.5 font-mono font-semibold text-amber-700 tabular-nums">
                        {formatINR(fl.startingPrice)}/project
                      </p>
                    </div>
                  </div>

                  {/* Portfolio Preview Strip */}
                  {latestProject ? (
                    <div className="mt-4 flex items-start justify-between gap-3 bg-[#F9FAFB] border border-slate-200 rounded-xl p-3.5">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-teal-800">
                          Latest AI-Verified Project · {latestProject.overallScore}/100
                        </p>
                        <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                          {latestProject.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                          {latestProject.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewFreelancer(fl)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:text-teal-950 shrink-0 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                    </div>
                  ) : (
                    <p className="mt-4 text-xs text-slate-500 italic">
                      Currently completing AI client rehearsals in The Nest.
                    </p>
                  )}
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setPreviewFreelancer(fl)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer whitespace-nowrap"
                  >
                    Full Portfolio ({fl.portfolio.length})
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onMessageFreelancer(fl.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Message
                    </button>
                    {alreadyOffered ? (
                      <span className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-teal-800">
                        <CheckCircle2 className="w-4 h-4" />
                        Offer Sent
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openOfferModal(fl)}
                        className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Send Offer
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Portfolio Preview Modal */}
      {previewFreelancer && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-teal-800">
                  {previewFreelancer.area}, {previewFreelancer.city} · {previewFreelancer.primarySkill}
                </p>
                <h2 className="mt-1 font-display font-bold text-2xl text-slate-950">
                  {previewFreelancer.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{previewFreelancer.schoolOrBio}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFreelancer(null)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {previewFreelancer.certificates.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">Verified Certificates</p>
                <div className="space-y-2">
                  {previewFreelancer.certificates.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-teal-950 inline-flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-amber-600" />
                        {c.skill} — Verified {c.score}%
                      </span>
                      <span className="font-mono text-teal-800">{c.id}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-700">
                AI-Verified Practice Portfolio ({previewFreelancer.portfolio.length})
              </p>
              {previewFreelancer.portfolio.length === 0 ? (
                <p className="text-xs text-slate-500">No completed portfolio items yet.</p>
              ) : (
                previewFreelancer.portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200 bg-[#F9FAFB] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-teal-800">
                        AI-Verified Practice Project · {item.businessName}
                      </span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        {item.overallScore}/100
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-950">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.summary}</p>
                    <p className="text-xs text-slate-500 italic">“{item.clientQuote}”</p>
                    <p className="text-[11px] font-mono text-slate-500 tabular-nums pt-1">
                      Communication {item.communicationScore} · Quality {item.qualityScore} ·
                      Timeliness {item.timelinessScore}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  const target = previewFreelancer;
                  setPreviewFreelancer(null);
                  onMessageFreelancer(target.id);
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Message {previewFreelancer.name.split(" ")[0]}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewFreelancer;
                  setPreviewFreelancer(null);
                  openOfferModal(target);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl cursor-pointer"
              >
                Send Local Offer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Offer Modal */}
      {offerTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-teal-800">
                  Direct Offer · {offerTarget.area}, {offerTarget.city}
                </p>
                <h2 className="mt-1 font-display font-bold text-xl text-slate-950">
                  Send Offer to {offerTarget.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOfferTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg cursor-pointer"
                aria-label="Close offer modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOfferSubmit} className="space-y-4">
              <div>
                <label htmlFor="off-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Project Name
                </label>
                <input
                  id="off-title"
                  type="text"
                  value={offerProjectTitle}
                  onChange={(e) => setOfferProjectTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label htmlFor="off-amt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fixed Offer Amount (₹)
                </label>
                <input
                  id="off-amt"
                  type="number"
                  min={500}
                  step={100}
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label htmlFor="off-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message to {offerTarget.name.split(" ")[0]}
                </label>
                <textarea
                  id="off-note"
                  rows={3}
                  value={offerNote}
                  onChange={(e) => setOfferNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {offerError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                  {offerError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setOfferTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-950 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Offer ({formatINR(Number(offerAmount) || 0)})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
