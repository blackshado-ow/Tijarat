"use client";

import React, { useState } from "react";
import { X, Send, MessageSquareText, Loader2, Sparkles } from "lucide-react";
import { QaMessageRecord } from "@/types/vyvsay";

interface QaDrawerProps {
  open: boolean;
  onClose: () => void;
  ideaId: string;
  isDemo?: boolean;
  demoMeta?: {
    title: string;
    targetLocation: string;
    pricePoint: number;
  };
  sectionKey: string;
  sectionTitle: string;
  sectionContext: unknown;
  messages: QaMessageRecord[];
  onNewMessages: (msgs: QaMessageRecord[]) => void;
}

export default function QaDrawer({
  open,
  onClose,
  ideaId,
  isDemo,
  demoMeta,
  sectionKey,
  sectionTitle,
  sectionContext,
  messages,
  onNewMessages,
}: QaDrawerProps) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const sectionMessages = messages.filter(
    (m) => m.sectionKey === sectionKey || sectionKey === "general"
  );

  const suggestions = [
    `What is the biggest hidden assumption in ${sectionTitle}?`,
    "How can I test this in 48 hours with under ₹2,000?",
    "Give me a concrete example for my target city.",
  ];

  async function askQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setQuestion("");

    try {
      const res = await fetch(`/api/ideas/${ideaId}/qa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionKey,
          sectionTitle,
          sectionContext,
          question: trimmed,
          demoMeta: isDemo ? demoMeta : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.userMessage && data.assistantMessage) {
        onNewMessages([data.userMessage, data.assistantMessage]);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 bg-slate-950/60 p-4 sm:p-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-brand-500/30 bg-brand-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand-300">
              <Sparkles className="h-3 w-3" />
              Ask Tijarat AI
            </span>
            <h3 className="mt-1.5 text-base font-bold text-white">
              {sectionTitle}
            </h3>
            <p className="text-xs text-slate-400">
              Ask follow-up questions grounded in this exact finding. Saved to Idea History.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {sectionMessages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-4 text-center">
              <MessageSquareText className="mx-auto h-7 w-7 text-slate-500" />
              <p className="mt-2 text-sm font-medium text-slate-200">
                No follow-up questions on this section yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Click a prompt below or type your own question.
              </p>
            </div>
          ) : (
            sectionMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl p-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "ml-8 bg-brand-600 text-white"
                    : "mr-4 border border-slate-800 bg-slate-950 text-slate-200 whitespace-pre-line"
                }`}
              >
                {msg.content}
              </div>
            ))
          )}

          {loading && (
            <div className="mr-4 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-brand-400" />
              Analyzing section context...
            </div>
          )}
        </div>

        {/* Quick suggestions + Input */}
        <div className="border-t border-slate-800 bg-slate-950/50 p-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => askQuestion(s)}
                disabled={loading}
                className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-left text-[11px] font-medium text-slate-300 transition hover:border-brand-500/50 hover:bg-brand-500/15 hover:text-brand-300"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(question);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask about ${sectionTitle}...`}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-3.5 py-2 text-white transition hover:bg-brand-500 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
