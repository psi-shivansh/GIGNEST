import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  CAFE_PORTFOLIO_IMAGE,
  formatINR,
  PRACTICE_BRIEFS,
  SKILLS,
  WEB_PORTFOLIO_IMAGE,
} from "../../data/seedData";
import type {
  ChatMessage,
  CityName,
  FreelancerTab,
  PortfolioItem,
  PracticeBrief,
  PracticeEvaluation,
  SkillType,
} from "../../types";

interface TheNestViewProps {
  freelancerName: string;
  city: CityName;
  area: string;
  primarySkill: SkillType;
  completedPortfolio: PortfolioItem[];
  onCompletePractice: (item: PortfolioItem) => void;
  onNavigate: (tab: FreelancerTab) => void;
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function getCoverForSkill(skill: SkillType): string | undefined {
  if (skill === "Graphic Design") return CAFE_PORTFOLIO_IMAGE;
  if (skill === "Web Development") return WEB_PORTFOLIO_IMAGE;
  return undefined;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      response.status === 404
        ? "AI Client API endpoint (/api/ai-client) was not found. Redeploy with the /api/ai-client.ts serverless function enabled."
        : `AI Client server returned an unexpected response (HTTP ${response.status}).`
    );
  }
  return (await response.json()) as T;
}

export const TheNestView: React.FC<TheNestViewProps> = ({
  freelancerName,
  city,
  area,
  primarySkill,
  completedPortfolio,
  onCompletePractice,
  onNavigate,
}) => {
  const [skillFilter, setSkillFilter] = useState<SkillType | "All">(primarySkill);
  const [activeBrief, setActiveBrief] = useState<PracticeBrief | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<PracticeEvaluation | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, evaluation]);

  const completedBusinessNames = new Set(completedPortfolio.map((p) => p.businessName));

  const visibleBriefs =
    skillFilter === "All"
      ? PRACTICE_BRIEFS
      : PRACTICE_BRIEFS.filter((b) => b.skill === skillFilter);

  const startBriefSession = (brief: PracticeBrief) => {
    setActiveBrief(brief);
    setEvaluation(null);
    setApiError(null);
    setInputText("");
    setMessages([
      {
        id: `open-${Date.now()}`,
        sender: "client",
        content: brief.openingMessage,
        timestamp: nowTimeLabel(),
      },
    ]);
  };

  const freelancerTurnsCount = messages.filter((m) => m.sender === "freelancer").length;

  const sendMessage = async (textOverride?: string) => {
    if (!activeBrief || isSending || isEvaluating) return;
    const trimmed = (textOverride ?? inputText).trim();
    if (!trimmed) return;

    const nextUserMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "freelancer",
      content: trimmed,
      timestamp: nowTimeLabel(),
    };

    const updatedMessages = [...messages, nextUserMsg];
    setMessages(updatedMessages);
    setInputText("");
    setApiError(null);
    setIsSending(true);

    try {
      const response = await fetch("/api/ai-client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          freelancerName,
          brief: {
            title: activeBrief.title,
            clientName: activeBrief.clientName,
            businessName: activeBrief.businessName,
            businessType: activeBrief.businessType,
            skill: activeBrief.skill,
            budget: activeBrief.budget,
            deadline: activeBrief.deadline,
            neighborhood: area,
            city,
            requirements: activeBrief.requirements,
            revisionTwist: activeBrief.revisionTwist,
          },
          messages: updatedMessages.map((m) => ({
            sender: m.sender,
            content: m.content,
          })),
        }),
      });

      const data = await parseJsonResponse<{ reply?: string; error?: string }>(response);
      if (!response.ok || !data.reply) {
        throw new Error(data.error || "Unable to reach the AI Client right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `client-${Date.now()}`,
          sender: "client",
          content: data.reply!,
          timestamp: nowTimeLabel(),
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Network hiccup while contacting the AI Client.";
      setApiError(
        `Friendly note: ${msg} You can retry sending a message, or click "Submit Final Work" to complete this rehearsal.`
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleEvaluateProject = async () => {
    if (!activeBrief || isEvaluating || isSending) return;
    setIsEvaluating(true);
    setApiError(null);

    try {
      const response = await fetch("/api/ai-client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "evaluate",
          freelancerName,
          brief: {
            title: activeBrief.title,
            clientName: activeBrief.clientName,
            businessName: activeBrief.businessName,
            businessType: activeBrief.businessType,
            skill: activeBrief.skill,
            budget: activeBrief.budget,
            deadline: activeBrief.deadline,
            neighborhood: area,
            city,
            requirements: activeBrief.requirements,
            revisionTwist: activeBrief.revisionTwist,
          },
          messages: messages.map((m) => ({
            sender: m.sender,
            content: m.content,
          })),
        }),
      });

      const data = await parseJsonResponse<{
        evaluation?: PracticeEvaluation;
        error?: string;
      }>(response);
      if (!response.ok || !data.evaluation) {
        throw new Error(data.error || "Could not generate client scorecard.");
      }

      const ev = data.evaluation;
      setEvaluation(ev);

      const newPortfolioItem: PortfolioItem = {
        id: `pf-nest-${Date.now()}`,
        title: ev.deliverableTitle || activeBrief.title,
        skill: activeBrief.skill,
        businessName: activeBrief.businessName,
        clientName: activeBrief.clientName,
        neighborhood: area,
        city,
        completedDate: new Date().toISOString().slice(0, 10),
        isAiVerified: true,
        communicationScore: ev.communicationScore,
        qualityScore: ev.qualityScore,
        timelinessScore: ev.timelinessScore,
        overallScore: ev.overallScore,
        summary: ev.summary,
        clientQuote: ev.clientQuote,
        strengths: ev.strengths || [],
        coverImage: getCoverForSkill(activeBrief.skill),
      };

      onCompletePractice(newPortfolioItem);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not connect to AI Client evaluator.";
      setApiError(
        `Friendly fallback: ${msg} Please check your connection and click "Submit Final Work" to retry.`
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  if (!activeBrief) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-amber-700">
              Step 02 · The Nest (AI Client Practice Arena)
            </p>
            <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
              Practice with realistic local clients — risk-free
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Every client below is powered by an AI local shop owner who answers questions,
              requests real revisions, and scores your communication, quality, and timeliness.{" "}
              <strong className="font-semibold text-slate-800">
                No public ratings — mistakes here stay private.
              </strong>{" "}
              Completed projects are automatically added to your portfolio.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shrink-0">
            <p className="text-xs text-slate-500">Take Flight Unlock Progress</p>
            <p className="font-mono text-lg font-bold text-teal-800 tabular-nums mt-0.5">
              {completedPortfolio.length} / 2 completed
            </p>
          </div>
        </div>

        {/* Skill Filter Segmented Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setSkillFilter("All")}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              skillFilter === "All"
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:text-slate-950"
            }`}
          >
            All Skills
          </button>
          {SKILLS.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setSkillFilter(skill)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                skillFilter === skill
                  ? "bg-amber-600 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:text-slate-950"
              }`}
            >
              {skill}
            </button>
          ))}
        </div>

        {/* Practice Briefs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleBriefs.map((brief) => {
            const isDone = completedBusinessNames.has(brief.businessName);
            return (
              <div
                key={brief.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500">
                      {brief.skill} · {area}, {city}
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Added to Portfolio
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 font-display font-bold text-xl text-slate-950">
                    {brief.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">
                    Client: <strong className="font-semibold text-slate-800">{brief.clientName}</strong> ·{" "}
                    {brief.businessName} ({brief.businessType})
                  </p>

                  <div className="mt-3 flex items-center gap-4 text-xs font-mono text-slate-700 tabular-nums">
                    <span>Mock Budget: {formatINR(brief.budget)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Deadline: {brief.deadline}</span>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
                    {brief.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">Zero public ratings · Risk-free</span>
                  <button
                    type="button"
                    onClick={() => startBriefSession(brief)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {isDone ? "Practice Again" : "Start Client Simulation"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Chat Arena
  const suggestedReply =
    activeBrief.quickReplies[Math.min(freelancerTurnsCount, activeBrief.quickReplies.length - 1)];

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveBrief(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          All practice briefs
        </button>

        <span className="text-xs text-slate-500">
          Risk-free practice · No public rating · {completedPortfolio.length}/2 completed
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Brief Specification */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-teal-800">Project Brief</p>
            <h1 className="mt-1 font-display font-bold text-lg text-slate-950">
              {activeBrief.title}
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              {activeBrief.clientName} · {activeBrief.businessName}
            </p>
            <p className="text-xs text-slate-500">
              {area}, {city} · {activeBrief.skill}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-200 text-xs">
            <div>
              <p className="text-slate-500">Mock Budget</p>
              <p className="font-mono font-semibold text-slate-950 tabular-nums mt-0.5">
                {formatINR(activeBrief.budget)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Deadline</p>
              <p className="font-mono font-semibold text-slate-950 tabular-nums mt-0.5">
                {activeBrief.deadline}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-800">Deliverable Requirements</p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 list-disc pl-4">
              {activeBrief.requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </div>

          {!evaluation && (
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <p className="text-xs text-slate-500">
                Ask clarifying questions, share your concept, respond to the client's revision
                request, then submit for your verified scorecard.
              </p>
              <button
                type="button"
                disabled={freelancerTurnsCount < 1 || isEvaluating || isSending}
                onClick={handleEvaluateProject}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-colors cursor-pointer"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Scoring Delivery...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="w-4 h-4" />
                    Submit Final Work for Review
                  </>
                )}
              </button>
              {freelancerTurnsCount < 1 && (
                <p className="text-[11px] text-slate-400 text-center">
                  Send at least 1 message to the client first
                </p>
              )}
            </div>
          )}
        </aside>

        {/* Right: Chat & Evaluation Panel */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
            <div>
              <p className="text-sm font-bold text-slate-950">{activeBrief.clientName}</p>
              <p className="text-xs text-slate-500">
                AI Client Bot · Owner, {activeBrief.businessName}
              </p>
            </div>
            <span className="text-xs font-medium text-teal-800">Private Practice Chat</span>
          </div>

          {/* Messages Stream */}
          <div className="p-5 space-y-4 min-h-[340px] max-h-[480px] overflow-y-auto bg-[#F9FAFB]">
            {messages.map((m) => {
              const isClient = m.sender === "client";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isClient ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isClient
                        ? "bg-white border border-slate-200 text-slate-800"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                  <span className="mt-1 px-1 text-[11px] text-slate-400">
                    {isClient ? activeBrief.clientName : freelancerName} · {m.timestamp}
                  </span>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs text-slate-500 inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                  <span>{activeBrief.clientName} is reviewing your message...</span>
                </div>
              </div>
            )}

            {apiError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            {/* Structured Evaluation Scorecard */}
            {evaluation && (
              <div className="bg-white border-2 border-teal-700/30 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                      <ShieldCheck className="w-4 h-4" />
                      <span>AI-Verified Practice Project · Added to Portfolio</span>
                    </div>
                    <h3 className="mt-1 font-display font-bold text-xl text-slate-950">
                      {evaluation.deliverableTitle}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-3xl font-bold text-teal-800 tabular-nums">
                      {evaluation.overallScore}
                      <span className="text-sm font-normal text-slate-400">/100</span>
                    </p>
                    <p className="text-[11px] text-slate-500">Overall Score</p>
                  </div>
                </div>

                {/* 3 Rubric Scores */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] text-slate-500">Communication</p>
                    <p className="mt-1 font-mono text-xl font-bold text-slate-950 tabular-nums">
                      {evaluation.communicationScore}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] text-slate-500">Quality</p>
                    <p className="mt-1 font-mono text-xl font-bold text-slate-950 tabular-nums">
                      {evaluation.qualityScore}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-[11px] text-slate-500">Timeliness</p>
                    <p className="mt-1 font-mono text-xl font-bold text-slate-950 tabular-nums">
                      {evaluation.timelinessScore}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{evaluation.summary}</p>

                <blockquote className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 text-sm text-teal-950 italic">
                  “{evaluation.clientQuote}” — {activeBrief.clientName}, {activeBrief.businessName}
                </blockquote>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-teal-800 mb-1.5">What went well</p>
                    <ul className="space-y-1 text-slate-600 list-disc pl-4">
                      {evaluation.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-amber-800 mb-1.5">Next-project coaching</p>
                    <ul className="space-y-1 text-slate-600 list-disc pl-4">
                      {evaluation.improvements.map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveBrief(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    Pick Another Practice Brief
                  </button>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigate("portfolio")}
                      className="px-4 py-2 text-xs font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors cursor-pointer"
                    >
                      View Portfolio
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate("take-flight")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer"
                    >
                      Go to Take Flight
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Chat Composer */}
          {!evaluation && (
            <div className="p-4 border-t border-slate-200 bg-white space-y-3">
              {/* Helpful quick-prompt starter for smooth pitching & fast demoing */}
              {suggestedReply && (
                <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <span className="text-slate-600 truncate">
                    <strong className="font-semibold text-slate-800">Suggested reply:</strong>{" "}
                    {suggestedReply}
                  </span>
                  <button
                    type="button"
                    disabled={isSending || isEvaluating}
                    onClick={() => sendMessage(suggestedReply)}
                    className="text-amber-700 hover:text-amber-800 font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    Send this
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Ask a clarifying question, pitch a concept, or share your revised delivery..."
                  disabled={isSending || isEvaluating}
                  className="flex-1 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 disabled:bg-slate-50"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || isSending || isEvaluating}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
