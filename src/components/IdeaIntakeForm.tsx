"use client";

import React, { useState } from "react";
import {
  Loader2,
  Rocket,
  Sparkles,
  MapPin,
  IndianRupee,
  Users,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ExternalLink,
  ArrowLeft,
  SearchCheck,
} from "lucide-react";
import { IdeaRecord } from "@/types/vyvsay";

interface WebSource {
  title: string;
  url: string;
  snippet: string;
  included: boolean;
}

interface IdeaIntakeFormProps {
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onDemoLogin: () => Promise<void>;
  onIdeaCreated: (idea: IdeaRecord) => void;
}

const PRESETS = [
  {
    title: "EV Two-Wheeler Battery Swap Kiosks",
    description:
      "2-minute battery swapping stations placed at neighborhood kirana stores and metro exits for delivery riders.",
    targetLocation: "Pune & Pimpri-Chinchwad",
    targetSegment: "Gig delivery riders (Swiggy, Zomato, Zepto)",
    pricePoint: 89,
    incomeTier: "budget" as const,
  },
  {
    title: "Pet Daycare & Vet-on-Call Subscription",
    description:
      "Verified neighborhood pet sitters + 24/7 video vet consultations for busy urban pet parents.",
    targetLocation: "Mumbai (Bandra & Powai)",
    targetSegment: "Dual-income urban pet owners",
    pricePoint: 1499,
    incomeTier: "affluent" as const,
  },
];

export default function IdeaIntakeForm({
  isAuthenticated,
  onRequireAuth,
  onDemoLogin,
  onIdeaCreated,
}: IdeaIntakeFormProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetLocation, setTargetLocation] = useState("Bengaluru");
  const [targetSegment, setTargetSegment] = useState(
    "Young working professionals"
  );
  const [pricePoint, setPricePoint] = useState(499);
  const [incomeTier, setIncomeTier] = useState<"budget" | "middle" | "affluent">(
    "middle"
  );

  // Step 2 state
  const [clarityWarnings, setClarityWarnings] = useState<string[]>([]);
  const [sources, setSources] = useState<WebSource[]>([]);
  const [customTitle, setCustomTitle] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [customSnippet, setCustomSnippet] = useState("");

  const [checking, setChecking] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  function applyPreset(p: (typeof PRESETS)[number]) {
    setTitle(p.title);
    setDescription(p.description);
    setTargetLocation(p.targetLocation);
    setTargetSegment(p.targetSegment);
    setPricePoint(p.pricePoint);
    setIncomeTier(p.incomeTier);
  }

  async function handleStep1Check(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    setError("");
    setChecking(true);
    try {
      const res = await fetch("/api/ideas/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          targetLocation,
          targetSegment,
          pricePoint,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not verify idea.");
        return;
      }

      setClarityWarnings(data.clarityCheck?.warnings || []);
      setSources(
        (data.sources || []).map(
          (s: { title: string; url: string; snippet: string }) => ({
            ...s,
            included: true,
          })
        )
      );
      setStep(2);
    } catch {
      setError("Network error while checking idea.");
    } finally {
      setChecking(false);
    }
  }

  function handleAddCustomSource() {
    if (!customTitle.trim() || !customSnippet.trim()) return;
    setSources((prev) => [
      {
        title: customTitle.trim(),
        url: customUrl.trim() || "https://example.com",
        snippet: customSnippet.trim(),
        included: true,
      },
      ...prev,
    ]);
    setCustomTitle("");
    setCustomUrl("");
    setCustomSnippet("");
  }

  async function handleStep2Generate() {
    setError("");
    setGenerating(true);
    try {
      const approvedSources = sources
        .filter((s) => s.included)
        .map(({ title: t, url, snippet }) => ({ title: t, url, snippet }));

      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          targetLocation,
          targetSegment,
          pricePoint,
          incomeTier,
          approvedSources,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate report.");
        return;
      }
      onIdeaCreated(data.idea);
    } catch {
      setError("Network error while generating report.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/60 p-6 shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/30 bg-brand-500/15 px-3 py-1 text-xs font-semibold text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              3-Step Evidence-First Pipeline (Open-Source Hugging Face AI)
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Validate your business idea before you build.
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              First check your idea scope, next review &amp; add real market
              sources, and finally generate your interactive viability report.
            </p>
          </div>
          {!isAuthenticated && (
            <button
              type="button"
              onClick={onDemoLogin}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/20 transition hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" />
              Launch Instant Demo
            </button>
          )}
        </div>

        {/* 3-Step Progress Indicator */}
        <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${
              step === 1
                ? "border-brand-500/50 bg-brand-500/15 text-brand-200"
                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
              1
            </span>
            Check Idea
          </div>
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${
              step === 2
                ? "border-brand-500/50 bg-brand-500/15 text-brand-200"
                : "border-slate-800 bg-slate-950/60 text-slate-500"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-slate-200">
              2
            </span>
            Review &amp; Add Sources
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 font-semibold text-slate-500">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[11px] font-bold text-slate-400">
              3
            </span>
            Viability Report
          </div>
        </div>
      </div>

      {step === 1 ? (
        /* STEP 1: Describe & Check Idea */
        <form
          onSubmit={handleStep1Check}
          className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl sm:p-8"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              Step 1: Describe &amp; Check Your Idea
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Quick fill:</span>
              {PRESETS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-brand-500/50 hover:bg-brand-500/15 hover:text-brand-300"
                >
                  {p.title.split(" ").slice(0, 3).join(" ")}...
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Idea Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Hyperlocal Macro-Tracked Tiffin Subscription"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                What problem does it solve &amp; how? *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your product/service, who it helps, and why customers would switch from existing options..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-brand-400" />
                  Target City / Geography
                </label>
                <input
                  type="text"
                  value={targetLocation}
                  onChange={(e) => setTargetLocation(e.target.value)}
                  placeholder="e.g., Bengaluru, Jaipur, Tier-2 India"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <Users className="h-3.5 w-3.5 text-brand-400" />
                  Target Customer Segment
                </label>
                <input
                  type="text"
                  value={targetSegment}
                  onChange={(e) => setTargetSegment(e.target.value)}
                  placeholder="e.g., College students, Kirana owners"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <IndianRupee className="h-3.5 w-3.5 text-brand-400" />
                  Expected Price Point (₹)
                </label>
                <input
                  type="number"
                  min={10}
                  value={pricePoint}
                  onChange={(e) => setPricePoint(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Customer Purchasing Power Tier
                </label>
                <select
                  value={incomeTier}
                  onChange={(e) =>
                    setIncomeTier(
                      e.target.value as "budget" | "middle" | "affluent"
                    )
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                >
                  <option value="budget">Budget / Price-Sensitive</option>
                  <option value="middle">Middle-Income Urban</option>
                  <option value="affluent">Affluent / Premium</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Next: We will check your scope and gather sources before building the report.
            </p>
            <button
              type="submit"
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:brightness-110 disabled:opacity-60"
            >
              {checking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Checking &amp; Gathering Sources...
                </>
              ) : (
                <>
                  <SearchCheck className="h-4 w-4" />
                  Step 2: Check &amp; Gather Sources
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* STEP 2: Review, Remove & Add Sources */
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Step 2: Review &amp; Add Sources Before Synthesis
              </h2>
              <p className="text-xs text-slate-400">
                Approve or uncheck sources, or add your own competitor/market link. Step 3 will build the report strictly from these.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-brand-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Edit Idea Inputs
            </button>
          </div>

          {/* Clarity Check Banner */}
          {clarityWarnings.length === 0 ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Scope Check Passed: {title} ({targetLocation} • ₹{pricePoint} • {incomeTier} tier)
            </div>
          ) : (
            <div className="space-y-1 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-4 w-4" />
                Scope Suggestions:
              </div>
              {clarityWarnings.map((w, i) => (
                <p key={i} className="pl-6">
                  • {w}
                </p>
              ))}
            </div>
          )}

          {/* Gathered Sources List */}
          <div className="space-y-2.5">
            {sources.map((src, idx) => (
              <label
                key={idx}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition ${
                  src.included
                    ? "border-brand-500/35 bg-slate-950/80"
                    : "border-slate-800 bg-slate-950/40 opacity-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={src.included}
                  onChange={() =>
                    setSources((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, included: !item.included } : item
                      )
                    )
                  }
                  className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-brand-500"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {src.title}
                    </span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-400 hover:underline"
                    >
                      Source
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{src.snippet}</p>
                </div>
              </label>
            ))}
          </div>

          {/* Add Custom Source */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300">
              Add Your Own Source / Field Observation (Optional)
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Source title (e.g., Local Competitor Menu)"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://... (optional)"
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={customSnippet}
                onChange={(e) => setCustomSnippet(e.target.value)}
                placeholder="Key fact or customer quote from this source..."
                className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomSource}
                className="inline-flex items-center gap-1 rounded-lg border border-brand-500/40 bg-brand-500/15 px-3 py-2 text-xs font-semibold text-brand-300 hover:bg-brand-500/25"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Source
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <span className="text-xs text-slate-400">
              {sources.filter((s) => s.included).length} sources selected for synthesis
            </span>
            <button
              type="button"
              onClick={handleStep2Generate}
              disabled={generating}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:brightness-110 disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Final Report...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" />
                  Step 3: Generate Final Viability Report
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
