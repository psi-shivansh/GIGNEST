import { useState } from "react";
import { LandingPage } from "./components/LandingPage";
import { AuthView } from "./components/AuthView";
import { WorkspaceShell } from "./components/WorkspaceShell";
import { FreelancerDashboard } from "./components/freelancer/FreelancerDashboard";
import { SkillTestView } from "./components/freelancer/SkillTestView";
import { TheNestView } from "./components/freelancer/TheNestView";
import { PortfolioView } from "./components/freelancer/PortfolioView";
import { TakeFlightView } from "./components/freelancer/TakeFlightView";
import { BusinessDashboard } from "./components/business/BusinessDashboard";
import { PostProjectView } from "./components/business/PostProjectView";
import { BrowseTalentView } from "./components/business/BrowseTalentView";
import { MessagesOffersView } from "./components/business/MessagesOffersView";
import {
  formatINR,
  getFreelancerTrustScore,
  SEED_APPLICATIONS,
  SEED_FREELANCERS,
  SEED_PROJECTS,
  SEED_THREADS,
} from "./data/seedData";
import type {
  ActiveSession,
  BusinessTab,
  Certificate,
  DirectOffer,
  FreelancerProfile,
  FreelancerTab,
  LocalProject,
  MessageThread,
  PortfolioItem,
  ProjectApplication,
  UserRole,
} from "./types";

const CURRENT_USER_FREELANCER_ID = "fl-current-user";

export default function App() {
  // All application state lives strictly in React state (no localStorage)
  const [screen, setScreen] = useState<"landing" | "auth" | "workspace">("landing");
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>("freelancer");
  const [session, setSession] = useState<ActiveSession | null>(null);

  const [freelancerTab, setFreelancerTab] = useState<FreelancerTab>("dashboard");
  const [businessTab, setBusinessTab] = useState<BusinessTab>("dashboard");

  const [freelancers, setFreelancers] = useState<FreelancerProfile[]>(SEED_FREELANCERS);
  const [projects, setProjects] = useState<LocalProject[]>(SEED_PROJECTS);
  const [applications, setApplications] = useState<ProjectApplication[]>(SEED_APPLICATIONS);
  const [offers, setOffers] = useState<DirectOffer[]>([]);
  const [threads, setThreads] = useState<MessageThread[]>(SEED_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(SEED_THREADS[0]?.id ?? null);

  // Ensure the current user always has a live FreelancerProfile entry in the marketplace directory
  const getOrBuildCurrentFreelancer = (activeSession: ActiveSession): FreelancerProfile => {
    const existing = freelancers.find((f) => f.id === CURRENT_USER_FREELANCER_ID);
    if (existing) return existing;
    return {
      id: CURRENT_USER_FREELANCER_ID,
      name: activeSession.name,
      email: activeSession.email,
      schoolOrBio: `Student Freelancer · ${activeSession.area}, ${activeSession.city}`,
      city: activeSession.city,
      area: activeSession.area,
      primarySkill: activeSession.primarySkill,
      startingPrice: 2000,
      certificates: [],
      portfolio: [],
      completedLocalJobs: 0,
      earnings: 0,
      isCurrentUser: true,
    };
  };

  const handleStartAuth = (role: UserRole) => {
    setAuthInitialRole(role);
    setScreen("auth");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuthComplete = (newSession: ActiveSession) => {
    setSession(newSession);
    setFreelancers((prev) => {
      const hasCurrent = prev.some((f) => f.id === CURRENT_USER_FREELANCER_ID);
      if (hasCurrent) {
        return prev.map((f) =>
          f.id === CURRENT_USER_FREELANCER_ID
            ? {
                ...f,
                name: newSession.role === "freelancer" ? newSession.name : f.name,
                email: newSession.email,
                city: newSession.city,
                area: newSession.area,
                primarySkill: newSession.primarySkill,
                schoolOrBio: `Student Freelancer · ${newSession.area}, ${newSession.city}`,
              }
            : f
        );
      }
      return [
        {
          id: CURRENT_USER_FREELANCER_ID,
          name: newSession.role === "freelancer" ? newSession.name : "Aarav Sharma",
          email: newSession.email,
          schoolOrBio: `Student Freelancer · ${newSession.area}, ${newSession.city}`,
          city: newSession.city,
          area: newSession.area,
          primarySkill: newSession.primarySkill,
          startingPrice: 2000,
          certificates: [],
          portfolio: [],
          completedLocalJobs: 0,
          earnings: 0,
          isCurrentUser: true,
        },
        ...prev,
      ];
    });
    setFreelancerTab("dashboard");
    setBusinessTab("dashboard");
    setScreen("workspace");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSwitchRole = () => {
    if (!session) return;
    const nextRole: UserRole = session.role === "freelancer" ? "business" : "freelancer";
    setSession({
      ...session,
      role: nextRole,
      businessName:
        session.businessName && session.businessName !== "Local Business"
          ? session.businessName
          : "Tapri & Chai Co.",
    });
    if (nextRole === "freelancer") {
      setFreelancerTab("dashboard");
    } else {
      setBusinessTab("dashboard");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEarnCertificate = (cert: Certificate) => {
    setFreelancers((prev) =>
      prev.map((f) => {
        if (f.id !== CURRENT_USER_FREELANCER_ID) return f;
        const others = f.certificates.filter((c) => c.skill !== cert.skill);
        return { ...f, certificates: [cert, ...others] };
      })
    );
  };

  const handleCompletePractice = (item: PortfolioItem) => {
    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === CURRENT_USER_FREELANCER_ID
          ? { ...f, portfolio: [item, ...f.portfolio] }
          : f
      )
    );
  };

  const handleApplyToProject = (projectId: string, pitch: string, proposedRate: number) => {
    if (!session) return;
    const currentFl = getOrBuildCurrentFreelancer(session);
    const trust = getFreelancerTrustScore(currentFl);
    const newApp: ProjectApplication = {
      id: `app-${Date.now()}`,
      projectId,
      freelancerId: currentFl.id,
      freelancerName: currentFl.name,
      freelancerArea: currentFl.area,
      freelancerCity: currentFl.city,
      freelancerSkill: currentFl.primarySkill,
      freelancerTrustScore: trust,
      pitch,
      proposedRate,
      appliedAt: "Just now",
      status: "pending",
    };
    setApplications((prev) => [newApp, ...prev]);
  };

  const handleCreateProject = (project: LocalProject) => {
    setProjects((prev) => [project, ...prev]);
  };

  const handleHireApplicant = (applicationId: string) => {
    const target = applications.find((a) => a.id === applicationId);
    if (!target) return;

    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? { ...a, status: "hired" } : a))
    );
    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === target.freelancerId
          ? {
              ...f,
              completedLocalJobs: f.completedLocalJobs + 1,
              earnings: f.earnings + target.proposedRate,
            }
          : f
      )
    );
  };

  const handleSendOffer = (offerData: Omit<DirectOffer, "id" | "sentAt" | "status">) => {
    const newOffer: DirectOffer = {
      ...offerData,
      id: `offer-${Date.now()}`,
      sentAt: "Just now",
      status: "pending",
    };
    setOffers((prev) => [newOffer, ...prev]);

    // Also open/append a message in the thread so the offer appears in chat history
    const fl = freelancers.find((f) => f.id === offerData.freelancerId);
    if (fl && session) {
      const timeLabel = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      const offerMsg = `Sent a direct offer for "${offerData.projectTitle}" (${formatINR(offerData.amount)}): ${offerData.note}`;
      setThreads((prev) => {
        const existing = prev.find((t) => t.freelancerId === fl.id);
        if (existing) {
          return prev.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  messages: [
                    ...t.messages,
                    { id: `msg-${Date.now()}`, sender: "business", text: offerMsg, time: timeLabel },
                  ],
                }
              : t
          );
        }
        return [
          {
            id: `thread-${fl.id}`,
            freelancerId: fl.id,
            freelancerName: fl.name,
            freelancerArea: fl.area,
            freelancerCity: fl.city,
            freelancerSkill: fl.primarySkill,
            businessName: session.businessName,
            messages: [
              { id: `msg-${Date.now()}`, sender: "business", text: offerMsg, time: timeLabel },
            ],
          },
          ...prev,
        ];
      });
    }
  };

  const handleAcceptOffer = (offerId: string) => {
    const target = offers.find((o) => o.id === offerId);
    if (!target) return;

    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: "accepted" } : o))
    );
    setFreelancers((prev) =>
      prev.map((f) =>
        f.id === target.freelancerId
          ? {
              ...f,
              completedLocalJobs: f.completedLocalJobs + 1,
              earnings: f.earnings + target.amount,
            }
          : f
      )
    );
  };

  const handleOpenMessageWithFreelancer = (freelancerId: string) => {
    if (!session) return;
    const fl = freelancers.find((f) => f.id === freelancerId);
    if (!fl) return;

    const existing = threads.find((t) => t.freelancerId === freelancerId);
    if (existing) {
      setActiveThreadId(existing.id);
    } else {
      const newThread: MessageThread = {
        id: `thread-${fl.id}-${Date.now()}`,
        freelancerId: fl.id,
        freelancerName: fl.name,
        freelancerArea: fl.area,
        freelancerCity: fl.city,
        freelancerSkill: fl.primarySkill,
        businessName: session.businessName,
        messages: [
          {
            id: `welcome-${Date.now()}`,
            sender: "freelancer",
            text: `Hi ${session.name.split(" ")[0]}! Thanks for reaching out from ${session.businessName}. I'm based in ${fl.area}, ${fl.city} — happy to chat about your project.`,
            time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
          },
        ],
      };
      setThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(newThread.id);
    }
    setBusinessTab("messages");
  };

  const handleSendThreadMessage = (threadId: string, text: string) => {
    const timeLabel = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                { id: `bm-${Date.now()}`, sender: "business", text, time: timeLabel },
              ],
            }
          : t
      )
    );
  };

  if (screen === "landing") {
    return (
      <LandingPage
        freelancers={freelancers}
        projects={projects}
        onStartAuth={handleStartAuth}
      />
    );
  }

  if (screen === "auth" || !session) {
    return (
      <AuthView
        initialRole={authInitialRole}
        onBack={() => setScreen("landing")}
        onComplete={handleAuthComplete}
      />
    );
  }

  const currentFreelancer = getOrBuildCurrentFreelancer(session);
  const isTakeFlightUnlocked =
    currentFreelancer.certificates.length > 0 && currentFreelancer.portfolio.length >= 2;

  const myFreelancerApps = applications.filter(
    (a) => a.freelancerId === CURRENT_USER_FREELANCER_ID
  );
  const myFreelancerOffers = offers.filter(
    (o) => o.freelancerId === CURRENT_USER_FREELANCER_ID
  );
  const myBusinessProjects = projects.filter(
    (p) => p.isPostedByCurrentUser || p.businessName === session.businessName
  );
  const myBusinessOffers = offers.filter((o) => o.businessName === session.businessName);

  return (
    <WorkspaceShell
      session={session}
      activeFreelancerTab={freelancerTab}
      activeBusinessTab={businessTab}
      onSelectFreelancerTab={(tab) => {
        setFreelancerTab(tab);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      onSelectBusinessTab={(tab) => {
        setBusinessTab(tab);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      isTakeFlightUnlocked={isTakeFlightUnlocked}
      onSwitchRole={handleSwitchRole}
      onSignOut={() => setScreen("landing")}
    >
      {session.role === "freelancer" ? (
        <>
          {freelancerTab === "dashboard" && (
            <FreelancerDashboard
              profile={currentFreelancer}
              applications={myFreelancerApps}
              offers={myFreelancerOffers}
              projects={projects}
              isTakeFlightUnlocked={isTakeFlightUnlocked}
              onNavigate={setFreelancerTab}
              onAcceptOffer={handleAcceptOffer}
            />
          )}
          {freelancerTab === "skill-test" && (
            <SkillTestView
              freelancerName={currentFreelancer.name}
              primarySkill={currentFreelancer.primarySkill}
              earnedCertificates={currentFreelancer.certificates}
              onEarnCertificate={handleEarnCertificate}
              onNavigate={setFreelancerTab}
            />
          )}
          {freelancerTab === "the-nest" && (
            <TheNestView
              freelancerName={currentFreelancer.name}
              city={currentFreelancer.city}
              area={currentFreelancer.area}
              primarySkill={currentFreelancer.primarySkill}
              completedPortfolio={currentFreelancer.portfolio}
              onCompletePractice={handleCompletePractice}
              onNavigate={setFreelancerTab}
            />
          )}
          {freelancerTab === "portfolio" && (
            <PortfolioView profile={currentFreelancer} onNavigate={setFreelancerTab} />
          )}
          {freelancerTab === "take-flight" && (
            <TakeFlightView
              profile={currentFreelancer}
              projects={projects}
              applications={myFreelancerApps}
              isUnlocked={isTakeFlightUnlocked}
              onApply={handleApplyToProject}
              onNavigate={setFreelancerTab}
            />
          )}
        </>
      ) : (
        <>
          {businessTab === "dashboard" && (
            <BusinessDashboard
              session={session}
              projects={projects}
              applications={applications}
              offers={offers}
              onNavigate={setBusinessTab}
              onHireApplicant={handleHireApplicant}
              onMessageFreelancer={handleOpenMessageWithFreelancer}
            />
          )}
          {businessTab === "post-project" && (
            <PostProjectView
              session={session}
              onCreateProject={handleCreateProject}
              onNavigate={setBusinessTab}
            />
          )}
          {businessTab === "browse-talent" && (
            <BrowseTalentView
              session={session}
              freelancers={freelancers}
              myProjects={myBusinessProjects}
              sentOffers={myBusinessOffers}
              onSendOffer={handleSendOffer}
              onMessageFreelancer={handleOpenMessageWithFreelancer}
            />
          )}
          {businessTab === "messages" && (
            <MessagesOffersView
              threads={threads}
              activeThreadId={activeThreadId}
              offers={myBusinessOffers}
              onSelectThread={setActiveThreadId}
              onSendMessage={handleSendThreadMessage}
              onNavigate={setBusinessTab}
            />
          )}
        </>
      )}
    </WorkspaceShell>
  );
}
