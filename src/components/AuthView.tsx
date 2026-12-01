import React, { useState } from "react";
import { ArrowLeft, Briefcase, GraduationCap, MapPin } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CITIES_AND_AREAS, CITY_NAMES, SKILLS } from "../data/seedData";
import type { ActiveSession, CityName, SkillType, UserRole } from "../types";

interface AuthViewProps {
  initialRole: UserRole;
  onBack: () => void;
  onComplete: (session: ActiveSession) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ initialRole, onBack, onComplete }) => {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState<CityName>("Jaipur");
  const [area, setArea] = useState<string>(CITIES_AND_AREAS.Jaipur[0]);
  const [primarySkill, setPrimarySkill] = useState<SkillType>("Graphic Design");
  const [error, setError] = useState<string | null>(null);

  const handleCityChange = (nextCity: CityName) => {
    setCity(nextCity);
    setArea(CITIES_AND_AREAS[nextCity][0]);
  };

  const fillDemoProfile = (targetRole: UserRole) => {
    setRole(targetRole);
    setError(null);
    if (targetRole === "freelancer") {
      setName("Aarav Sharma");
      setEmail("aarav.sharma@mnit.ac.in");
      setCity("Jaipur");
      setArea("Malviya Nagar");
      setPrimarySkill("Graphic Design");
    } else {
      setName("Neha Agarwal");
      setBusinessName("Tapri & Chai Co.");
      setEmail("neha@taprichai.in");
      setCity("Jaipur");
      setArea("C-Scheme");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your full name to continue.");
      return;
    }

    if (role === "business" && mode === "signup" && businessName.trim().length < 2) {
      setError("Please enter your local business name.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    const resolvedName =
      name.trim() || (role === "freelancer" ? "Aarav Sharma" : "Neha Agarwal");
    const resolvedBusiness =
      businessName.trim() || (role === "business" ? "Tapri & Chai Co." : "Local Business");

    onComplete({
      role,
      name: resolvedName,
      businessName: resolvedBusiness,
      email: email.trim(),
      city,
      area,
      primarySkill,
    });
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <BrandLogo size="md" onClick={onBack} />
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to overview
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
                {mode === "signup" ? "Join your neighborhood hub" : "Welcome back to GigNest"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Choose your role and city so we match you with people right around the corner.
              </p>
            </div>
          </div>

          {/* Auth Mode Switcher */}
          <div className="mt-6 flex items-center justify-between gap-3 flex-wrap">
            <div className="inline-flex p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  mode === "signup" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600"
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  mode === "login" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600"
                }`}
              >
                Sign In
              </button>
            </div>

            <button
              type="button"
              onClick={() => fillDemoProfile(role)}
              className="text-xs font-semibold text-teal-800 hover:text-teal-950 underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Quick-fill {role === "freelancer" ? "student" : "business"} demo
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {/* Role Picker */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Select your role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("freelancer")}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    role === "freelancer"
                      ? "border-amber-600 bg-amber-50/70"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-950">
                    <GraduationCap
                      className={`w-4 h-4 ${
                        role === "freelancer" ? "text-amber-600" : "text-slate-500"
                      }`}
                    />
                    <span>Freelancer</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Prove your skill, practice in The Nest, and land local gigs.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("business")}
                  className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                    role === "business"
                      ? "border-teal-700 bg-teal-50/70"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold text-sm text-slate-950">
                    <Briefcase
                      className={`w-4 h-4 ${
                        role === "business" ? "text-teal-700" : "text-slate-500"
                      }`}
                    />
                    <span>Local Business</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Post neighborhood projects and hire vetted student talent.
                  </p>
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {role === "freelancer" ? "Full name" : "Your name"}
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={role === "freelancer" ? "e.g. Aarav Sharma" : "e.g. Neha Agarwal"}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  />
                </div>

                {role === "business" ? (
                  <div>
                    <label
                      htmlFor="auth-biz"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Business name
                    </label>
                    <input
                      id="auth-biz"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Tapri & Chai Co."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="auth-skill"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Primary skill
                    </label>
                    <select
                      id="auth-skill"
                      value={primarySkill}
                      onChange={(e) => setPrimarySkill(e.target.value as SkillType)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    >
                      {SKILLS.map((skill) => (
                        <option key={skill} value={skill}>
                          {skill}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                {role === "freelancer" ? "College or personal email" : "Business email"}
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === "freelancer" ? "you@college.ac.in" : "owner@yourcafe.in"
                }
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>

            {/* City & Area Selection */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2.5">
                <MapPin className="w-3.5 h-3.5 text-teal-700" />
                <span>Hyperlocal matching location</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="auth-city" className="block text-xs text-slate-600 mb-1">
                    City
                  </label>
                  <select
                    id="auth-city"
                    value={city}
                    onChange={(e) => handleCityChange(e.target.value as CityName)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  >
                    {CITY_NAMES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="auth-area" className="block text-xs text-slate-600 mb-1">
                    Neighborhood / Area
                  </label>
                  <select
                    id="auth-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  >
                    {CITIES_AND_AREAS[city].map((neighborhood) => (
                      <option key={neighborhood} value={neighborhood}>
                        {neighborhood}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className={`w-full py-3 px-4 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                role === "freelancer"
                  ? "bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-500"
                  : "bg-teal-700 hover:bg-teal-800 focus-visible:ring-teal-700"
              }`}
            >
              {mode === "signup"
                ? role === "freelancer"
                  ? "Enter Freelancer Workspace"
                  : "Enter Business Workspace"
                : "Sign In"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
