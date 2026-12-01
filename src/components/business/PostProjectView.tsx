import React, { useState } from "react";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { CITIES_AND_AREAS, CITY_NAMES, formatINR, SKILLS } from "../../data/seedData";
import type { ActiveSession, BusinessTab, CityName, LocalProject, SkillType } from "../../types";

interface PostProjectViewProps {
  session: ActiveSession;
  onCreateProject: (project: LocalProject) => void;
  onNavigate: (tab: BusinessTab) => void;
}

export const PostProjectView: React.FC<PostProjectViewProps> = ({
  session,
  onCreateProject,
  onNavigate,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skill, setSkill] = useState<SkillType>("Graphic Design");
  const [budgetMin, setBudgetMin] = useState("2200");
  const [budgetMax, setBudgetMax] = useState("3500");
  const [deadline, setDeadline] = useState("5 days");
  const [city, setCity] = useState<CityName>(session.city);
  const [area, setArea] = useState<string>(session.area);
  const [error, setError] = useState<string | null>(null);
  const [publishedProject, setPublishedProject] = useState<LocalProject | null>(null);

  const handleCityChange = (nextCity: CityName) => {
    setCity(nextCity);
    setArea(CITIES_AND_AREAS[nextCity][0]);
  };

  const fillQuickBrief = () => {
    setTitle("Weekend Terrace Pop-Up Poster & Instagram Story Kit");
    setDescription(
      `Need a vibrant, legible A3 print poster and 3 matching Instagram Story slides for ${session.businessName}'s upcoming weekend acoustic chai evening. Would love a student in ${session.area}, ${session.city} who can review print proofs locally.`
    );
    setSkill("Graphic Design");
    setBudgetMin("2200");
    setBudgetMax("3400");
    setDeadline("4 days");
    setCity(session.city);
    setArea(session.area);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 6) {
      setError("Please enter a clear project title (at least 6 characters).");
      return;
    }
    if (description.trim().length < 20) {
      setError("Please describe what you need delivered (at least 20 characters).");
      return;
    }
    const min = Number(budgetMin);
    const max = Number(budgetMax);
    if (!min || !max || min <= 0 || max < min) {
      setError("Please enter a valid budget range where maximum is at least the minimum.");
      return;
    }
    if (!deadline.trim()) {
      setError("Please specify a target deadline.");
      return;
    }

    const newProject: LocalProject = {
      id: `proj-custom-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      businessName: session.businessName,
      businessOwner: session.name,
      skill,
      budgetMin: min,
      budgetMax: max,
      deadline: deadline.trim(),
      city,
      area,
      postedAt: "Just now",
      status: "open",
      isPostedByCurrentUser: true,
    };

    onCreateProject(newProject);
    setPublishedProject(newProject);
  };

  if (publishedProject) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6 text-teal-700" />
        </div>
        <div>
          <p className="text-xs font-semibold text-teal-800">
            Live on Take Flight · {publishedProject.area}, {publishedProject.city}
          </p>
          <h1 className="mt-1.5 font-display font-bold text-2xl text-slate-950">
            {publishedProject.title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your project is now visible to verified {publishedProject.skill} students in{" "}
            {publishedProject.area} and across {publishedProject.city}. Budget:{" "}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {formatINR(publishedProject.budgetMin)}–{formatINR(publishedProject.budgetMax)}
            </span>{" "}
            · Deadline: {publishedProject.deadline}.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate("browse-talent")}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer"
          >
            Invite Local {publishedProject.skill} Talent
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-teal-800">Hyperlocal Brief</p>
          <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            Post a Local Project
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Reach skill-tested, AI-trained college freelancers right in your neighborhood.
          </p>
        </div>
        <button
          type="button"
          onClick={fillQuickBrief}
          className="text-xs font-semibold text-amber-700 hover:text-amber-800 underline underline-offset-4 cursor-pointer whitespace-nowrap"
        >
          Auto-fill sample brief
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div>
          <label htmlFor="pp-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Project Title
          </label>
          <input
            id="pp-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Fall Menu Design & Instagram Launch Kit"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <label htmlFor="pp-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
            Project Description & Deliverables
          </label>
          <textarea
            id="pp-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you need, your customers, and any neighborhood details..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pp-skill" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Skill Needed
            </label>
            <select
              id="pp-skill"
              value={skill}
              onChange={(e) => setSkill(e.target.value as SkillType)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {SKILLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="pp-deadline"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Target Deadline
            </label>
            <input
              id="pp-deadline"
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g. 5 days"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="pp-min" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Min Budget (₹)
            </label>
            <input
              id="pp-min"
              type="number"
              min={500}
              step={100}
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div>
            <label htmlFor="pp-max" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Max Budget (₹)
            </label>
            <input
              id="pp-max"
              type="number"
              min={500}
              step={100}
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2.5">
            <MapPin className="w-3.5 h-3.5 text-teal-700" />
            <span>Neighborhood Location</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pp-city" className="block text-xs text-slate-600 mb-1">
                City
              </label>
              <select
                id="pp-city"
                value={city}
                onChange={(e) => handleCityChange(e.target.value as CityName)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {CITY_NAMES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pp-area" className="block text-xs text-slate-600 mb-1">
                Area / Neighborhood
              </label>
              <select
                id="pp-area"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {CITIES_AND_AREAS[city].map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-950 rounded-xl cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer"
          >
            Publish Local Project
          </button>
        </div>
      </form>
    </div>
  );
};
