import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { SKILLS } from "../../data/seedData";
import { SKILL_QUESTIONS } from "../../data/skillQuestions";
import { downloadCertificatePng } from "../../utils/certificateCanvas";
import type { Certificate, FreelancerTab, SkillType } from "../../types";

interface SkillTestViewProps {
  freelancerName: string;
  primarySkill: SkillType;
  earnedCertificates: Certificate[];
  onEarnCertificate: (cert: Certificate) => void;
  onNavigate: (tab: FreelancerTab) => void;
}

const TEST_DURATION_SECONDS = 300; // 5 minutes for 10 questions

const SKILL_PREFIX: Record<SkillType, string> = {
  "Graphic Design": "GD",
  "Web Development": "WD",
  "Content Writing": "CW",
  "Social Media": "SM",
  "Video Editing": "VE",
};

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const SkillTestView: React.FC<SkillTestViewProps> = ({
  freelancerName,
  primarySkill,
  earnedCertificates,
  onEarnCertificate,
  onNavigate,
}) => {
  const [phase, setPhase] = useState<"select" | "active" | "result">("select");
  const [selectedSkill, setSelectedSkill] = useState<SkillType>(primarySkill);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION_SECONDS);
  const [resultScore, setResultScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [issuedCert, setIssuedCert] = useState<Certificate | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const questions = SKILL_QUESTIONS[selectedSkill];

  const finishTest = (finalAnswers: Record<number, number>) => {
    const qs = SKILL_QUESTIONS[selectedSkill];
    let correct = 0;
    qs.forEach((q, idx) => {
      if (finalAnswers[idx] === q.correctIndex) {
        correct += 1;
      }
    });
    const pct = Math.round((correct / qs.length) * 100);
    setCorrectCount(correct);
    setResultScore(pct);
    setShowReview(false);

    if (pct >= 70) {
      const existing = earnedCertificates.find((c) => c.skill === selectedSkill);
      const uniqueNum = Math.floor(1000 + Math.random() * 8999);
      const cert: Certificate = existing
        ? { ...existing, score: Math.max(existing.score, pct) }
        : {
            id: `GN-2026-${SKILL_PREFIX[selectedSkill]}-${uniqueNum}`,
            freelancerName,
            skill: selectedSkill,
            score: pct,
            issuedDate: new Date().toISOString().slice(0, 10),
          };
      setIssuedCert(cert);
      onEarnCertificate(cert);
    } else {
      setIssuedCert(null);
    }
    setPhase("result");
  };

  useEffect(() => {
    if (phase !== "active") return;
    if (timeLeft <= 0) {
      finishTest(answers);
      return;
    }
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timeLeft]);

  const startTest = (skill: SkillType) => {
    setSelectedSkill(skill);
    setCurrentIndex(0);
    setAnswers({});
    setTimeLeft(TEST_DURATION_SECONDS);
    setIssuedCert(null);
    setPhase("active");
  };

  const handleCopyShare = (cert: Certificate) => {
    const shareText = `GigNest Verified Skill Certificate — ${cert.freelancerName} earned ${cert.score}% in ${cert.skill} (ID: ${cert.id}) · https://gignest.local/verify/${cert.id}`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopiedId(cert.id);
    window.setTimeout(() => setCopiedId(null), 2400);
  };

  if (phase === "select") {
    return (
      <div className="space-y-8">
        <div>
          <p className="text-xs font-semibold text-amber-700">Step 01 · Skill Verification</p>
          <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
            Prove your craft with a timed skill test
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Pick a skill below to take a 10-question practical assessment (5 minutes). Score{" "}
            <strong className="font-semibold text-slate-900">70% or higher</strong> to earn a
            downloadable, shareable GigNest Certificate with a unique verification ID.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SKILLS.map((skill) => {
            const cert = earnedCertificates.find((c) => c.skill === skill);
            const isPrimary = skill === primarySkill;
            return (
              <div
                key={skill}
                className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">
                      {isPrimary ? "Primary skill" : "Additional track"}
                    </p>
                    {cert && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Certified ({cert.score}%)
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display font-bold text-xl text-slate-950">{skill}</h2>
                  <p className="mt-2 text-xs text-slate-600">
                    10 real-world local client questions · 5:00 timer · Pass at 70%+
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => startTest(skill)}
                    className={`flex-1 py-2.5 px-4 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      cert
                        ? "text-slate-800 bg-slate-100 hover:bg-slate-200"
                        : "text-white bg-amber-600 hover:bg-amber-700"
                    }`}
                  >
                    {cert ? "Retake Test" : "Start 10-Question Test"}
                  </button>
                  {cert && (
                    <button
                      type="button"
                      onClick={() => downloadCertificatePng(cert)}
                      className="p-2.5 text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors cursor-pointer"
                      title="Download Certificate PNG"
                      aria-label={`Download ${skill} certificate`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Earned Certificates Showcase */}
        {earnedCertificates.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display font-bold text-xl text-slate-950">
              Your Earned Certificates
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {earnedCertificates.map((cert) => (
                <div
                  key={cert.id}
                  className="bg-white border-2 border-teal-800/20 rounded-2xl p-6 relative overflow-hidden"
                >
                  <div className="h-1.5 bg-teal-700 absolute inset-x-0 top-0" />
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-teal-800">
                        GigNest Verified Skill Certificate
                      </p>
                      <h3 className="mt-1 font-display font-bold text-2xl text-slate-950">
                        {cert.skill}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">Awarded to {cert.freelancerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-2xl font-bold text-amber-600 tabular-nums">
                        {cert.score}%
                      </p>
                      <p className="text-[11px] text-slate-500">Verified Score</p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      ID: {cert.id} · Issued {cert.issuedDate}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyShare(cert)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === cert.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-teal-700" />
                            Copied Link
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Share Link
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadCertificatePng(cert)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PNG
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  if (phase === "active") {
    const q = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const isLowTime = timeLeft <= 45;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Assessment Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Timed Skill Assessment</p>
            <h1 className="font-display font-bold text-lg text-slate-950">{selectedSkill}</h1>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-[11px] text-slate-500">Answered</p>
              <p className="font-mono text-sm font-semibold text-slate-950 tabular-nums">
                {answeredCount} / {questions.length}
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-semibold tabular-nums ${
                isLowTime ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-900"
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(timeLeft)}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-600 transition-all duration-200"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Question Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <p className="font-mono text-xs font-semibold text-teal-800 tabular-nums">
            Question {currentIndex + 1} of {questions.length}
          </p>
          <h2 className="mt-2 font-display font-bold text-xl sm:text-2xl text-slate-950 leading-snug">
            {q.question}
          </h2>

          <div className="mt-6 space-y-3">
            {q.options.map((opt, optIdx) => {
              const chosen = answers[currentIndex] === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentIndex]: optIdx }))}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 cursor-pointer ${
                    chosen
                      ? "border-amber-600 bg-amber-50/70 text-slate-950"
                      : "border-slate-200 hover:border-slate-300 bg-white text-slate-700"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                      chosen ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                currentIndex === 0 ? setPhase("select") : setCurrentIndex((i) => i - 1)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-950 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {currentIndex === 0 ? "Cancel" : "Previous"}
            </button>

            <div className="flex items-center gap-2.5">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  Next Question
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => finishTest(answers)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer"
                >
                  Submit Test ({answeredCount}/{questions.length})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Question Jump Dots */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {questions.map((_, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = answers[idx] !== undefined;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-9 h-9 rounded-lg font-mono text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                  isCurrent
                    ? "bg-slate-900 text-white"
                    : isAnswered
                      ? "bg-amber-100 text-amber-900"
                      : "bg-white border border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Result Phase
  const passed = resultScore >= 70;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p
              className={`text-xs font-semibold ${passed ? "text-teal-800" : "text-red-700"}`}
            >
              {passed ? "Assessment Passed · Certificate Issued" : "Below 70% Passing Bar"}
            </p>
            <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950">
              {selectedSkill} — {resultScore}%
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              You answered <span className="font-mono font-semibold tabular-nums">{correctCount}</span>{" "}
              out of <span className="font-mono font-semibold tabular-nums">{questions.length}</span>{" "}
              questions correctly.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => startTest(selectedSkill)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake
            </button>
            <button
              type="button"
              onClick={() => onNavigate("the-nest")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors cursor-pointer"
            >
              Next: Enter The Nest
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Certificate Preview Card */}
        {passed && issuedCert ? (
          <div className="mt-6 rounded-2xl border-2 border-teal-800/30 bg-[#F9FAFB] p-6 sm:p-8 text-center relative overflow-hidden">
            <div className="h-2 bg-teal-700 absolute inset-x-0 top-0" />
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 mt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>GIGNEST VERIFIED SKILL CERTIFICATE</span>
            </div>
            <p className="mt-4 text-xs text-slate-500">This certifies that</p>
            <h2 className="mt-1 font-display font-bold text-3xl sm:text-4xl text-slate-950">
              {issuedCert.freelancerName}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              passed the timed GigNest practical assessment in
            </p>
            <p className="mt-1 font-display font-bold text-2xl text-amber-600">
              {issuedCert.skill}
            </p>
            <p className="mt-2 font-mono text-sm font-semibold text-teal-800 tabular-nums">
              Score: {issuedCert.score}% · Threshold: 70%
            </p>

            <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-slate-500">Issue Date</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {issuedCert.issuedDate}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Unique Certificate ID</p>
                <p className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {issuedCert.id}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Verification Authority</p>
                <p className="mt-0.5 font-semibold text-teal-800">GigNest Local Trust</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => downloadCertificatePng(issuedCert)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Certificate (PNG)
              </button>
              <button
                type="button"
                onClick={() => handleCopyShare(issuedCert)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
              >
                {copiedId === issuedCert.id ? (
                  <>
                    <Check className="w-4 h-4 text-teal-700" />
                    Verification Link Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Share Link
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 p-5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950">
            You need at least <strong>7 out of 10 (70%)</strong> to earn your verified certificate.
            Review the answer explanations below and try again right away — there is no penalty for
            retaking.
          </div>
        )}

        {/* Answer Review Toggle */}
        <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="text-sm font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
          >
            {showReview ? "Hide answer review" : "Review all 10 answers & explanations"}
          </button>
          <button
            type="button"
            onClick={() => setPhase("select")}
            className="text-sm font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            All skill tests
          </button>
        </div>

        {showReview && (
          <div className="mt-4 divide-y divide-slate-200 border-t border-slate-200">
            {questions.map((q, idx) => {
              const userChoice = answers[idx];
              const isCorrect = userChoice === q.correctIndex;
              return (
                <div key={q.id} className="py-4 space-y-1.5">
                  <div className="flex items-start gap-2.5">
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-1" />
                    )}
                    <p className="text-sm font-semibold text-slate-900">
                      {idx + 1}. {q.question}
                    </p>
                  </div>
                  <p className="pl-6 text-xs text-slate-600">
                    Correct answer:{" "}
                    <span className="font-semibold text-teal-800">
                      {q.options[q.correctIndex]}
                    </span>
                    {!isCorrect && userChoice !== undefined && (
                      <>
                        {" "}
                        · Your answer:{" "}
                        <span className="text-red-700">{q.options[userChoice]}</span>
                      </>
                    )}
                  </p>
                  <p className="pl-6 text-xs text-slate-500">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
