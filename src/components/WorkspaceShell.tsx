import React, { useState } from "react";
import {
  Award,
  Briefcase,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  PlusCircle,
  Repeat,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type { ActiveSession, BusinessTab, FreelancerTab } from "../types";

interface WorkspaceShellProps {
  session: ActiveSession;
  activeFreelancerTab: FreelancerTab;
  activeBusinessTab: BusinessTab;
  onSelectFreelancerTab: (tab: FreelancerTab) => void;
  onSelectBusinessTab: (tab: BusinessTab) => void;
  isTakeFlightUnlocked: boolean;
  onSwitchRole: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const FREELANCER_TITLES: Record<FreelancerTab, string> = {
  dashboard: "Dashboard",
  "skill-test": "Skill Test",
  "the-nest": "The Nest",
  portfolio: "Portfolio",
  "take-flight": "Take Flight",
};

const BUSINESS_TITLES: Record<BusinessTab, string> = {
  dashboard: "Dashboard",
  "post-project": "Post a Project",
  "browse-talent": "Local Talent",
  messages: "Messages & Offers",
};

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  session,
  activeFreelancerTab,
  activeBusinessTab,
  onSelectFreelancerTab,
  onSelectBusinessTab,
  isTakeFlightUnlocked,
  onSwitchRole,
  onSignOut,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isFreelancer = session.role === "freelancer";
  const currentTitle = isFreelancer
    ? FREELANCER_TITLES[activeFreelancerTab]
    : BUSINESS_TITLES[activeBusinessTab];

  const freelancerNav: Array<{
    id: FreelancerTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    locked?: boolean;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "skill-test", label: "Skill Test", icon: Award },
    { id: "the-nest", label: "The Nest", icon: Sparkles },
    { id: "portfolio", label: "Portfolio", icon: FolderKanban },
    {
      id: "take-flight",
      label: "Take Flight",
      icon: isTakeFlightUnlocked ? Compass : Lock,
      locked: !isTakeFlightUnlocked,
    },
  ];

  const businessNav: Array<{
    id: BusinessTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "post-project", label: "Post a Project", icon: PlusCircle },
    { id: "browse-talent", label: "Local Talent", icon: Users },
    { id: "messages", label: "Messages & Offers", icon: MessageSquare },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <BrandLogo size="sm" onClick={onSignOut} />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-slate-200 bg-slate-50/70">
        <p className="text-xs font-semibold text-slate-900 truncate">
          {isFreelancer ? session.name : session.businessName}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1 truncate">
          <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
          <span className="truncate">
            {session.area}, {session.city}
          </span>
        </p>
        <p className="mt-1 text-[11px] font-medium text-slate-500">
          {isFreelancer ? `Freelancer · ${session.primarySkill}` : `Local Business · ${session.name}`}
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {isFreelancer
          ? freelancerNav.map((item) => {
              const Icon = item.icon;
              const active = activeFreelancerTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectFreelancerTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-amber-50 text-amber-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? "text-amber-600" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.locked && (
                    <span className="text-[11px] font-normal text-slate-400">Locked</span>
                  )}
                </button>
              );
            })
          : businessNav.map((item) => {
              const Icon = item.icon;
              const active = activeBusinessTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectBusinessTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-teal-50 text-teal-900 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? "text-teal-700" : "text-slate-400"}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
      </nav>

      {/* Role Switcher & Sign Out */}
      <div className="p-3 border-t border-slate-200 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            onSwitchRole();
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <Repeat className="w-3.5 h-3.5 shrink-0" />
          <span>{isFreelancer ? "Switch to Business View" : "Switch to Freelancer View"}</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Back to Landing</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Header (<= 15% mobile height) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 h-16 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-950 rounded-lg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 truncate">
                {isFreelancer ? "Freelancer Workspace" : "Local Business Workspace"} /{" "}
                <span className="text-slate-900 font-semibold">{currentTitle}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isFreelancer ? (
              <button
                type="button"
                onClick={() => onSelectFreelancerTab("the-nest")}
                className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open The Nest
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectBusinessTab("post-project")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                Post Project
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
