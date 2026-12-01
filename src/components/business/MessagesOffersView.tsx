import React, { useState } from "react";
import { MapPin, MessageSquare, Send } from "lucide-react";
import type { BusinessTab, DirectOffer, MessageThread } from "../../types";

interface MessagesOffersViewProps {
  threads: MessageThread[];
  activeThreadId: string | null;
  offers: DirectOffer[];
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onNavigate: (tab: BusinessTab) => void;
}

export const MessagesOffersView: React.FC<MessagesOffersViewProps> = ({
  threads,
  activeThreadId,
  offers,
  onSelectThread,
  onSendMessage,
  onNavigate,
}) => {
  const [draft, setDraft] = useState("");
  const currentThread =
    threads.find((t) => t.id === activeThreadId) || threads[0] || null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentThread || !draft.trim()) return;
    onSendMessage(currentThread.id, draft.trim());
    setDraft("");
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-teal-800">Local Communication</p>
        <h1 className="mt-1 font-display font-bold text-2xl sm:text-3xl text-slate-950 tracking-tight">
          Messages & Direct Offers
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Coordinate quick neighborhood meetups, share brief files, and track sent offers.
        </p>
      </div>

      {threads.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <MessageSquare className="w-9 h-9 text-slate-300 mx-auto" />
          <p className="mt-3 font-display font-bold text-lg text-slate-900">
            No conversations yet
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Browse local freelancers and start a conversation or send an offer.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("browse-talent")}
            className="mt-4 px-5 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl cursor-pointer"
          >
            Browse Local Talent
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Threads List */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <p className="text-xs font-semibold text-slate-700">
                Local Freelancers ({threads.length})
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {threads.map((t) => {
                const isSelected = currentThread?.id === t.id;
                const lastMsg = t.messages[t.messages.length - 1];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectThread(t.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      isSelected ? "bg-teal-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-950 truncate">{t.freelancerName}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t.freelancerSkill} · {t.freelancerArea}, {t.freelancerCity}
                    </p>
                    {lastMsg && (
                      <p className="mt-1.5 text-xs text-slate-600 truncate">{lastMsg.text}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Conversation */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
            {currentThread && (
              <>
                <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-950">
                      {currentThread.freelancerName}
                    </p>
                    <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-teal-700" />
                      {currentThread.freelancerArea}, {currentThread.freelancerCity} ·{" "}
                      {currentThread.freelancerSkill}
                    </p>
                  </div>
                  {offers.some((o) => o.freelancerId === currentThread.freelancerId) && (
                    <span className="text-xs font-semibold text-teal-800">Offer Active</span>
                  )}
                </div>

                <div className="p-5 space-y-3.5 min-h-[300px] max-h-[420px] overflow-y-auto bg-[#F9FAFB]">
                  {currentThread.messages.map((m) => {
                    const isBiz = m.sender === "business";
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isBiz ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                            isBiz
                              ? "bg-teal-700 text-white"
                              : "bg-white border border-slate-200 text-slate-800"
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="mt-1 px-1 text-[11px] text-slate-400">{m.time}</span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSend}
                  className="p-4 border-t border-slate-200 bg-white flex items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${currentThread.freelancerName.split(" ")[0]}...`}
                    className="flex-1 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
