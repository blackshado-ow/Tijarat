"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  CheckCircle2,
  Flag,
  MessageSquarePlus,
  ExternalLink,
  SlidersHorizontal,
  ShieldAlert,
  TrendingUp,
  Users,
  Swords,
  ClipboardCheck,
  RefreshCw,
  Ban,
  RotateCcw,
  ArrowLeft,
  LineChart as LineChartIcon,
  Pencil,
  X,
  Loader2,
} from "lucide-react";
import {
  ConfidenceLevel,
  IdeaAssumptions,
  IdeaRecord,
  QaMessageRecord,
} from "@/types/vyvsay";
import QaDrawer from "./QaDrawer";

interface ReportViewProps {
  idea: IdeaRecord;
  isDemo?: boolean;
  qaMessages: QaMessageRecord[];
  onIdeaUpdated: (updated: IdeaRecord) => void;
  onNewQaMessages: (msgs: QaMessageRecord[]) => void;
  onBackToHistory: () => void;
}

function ConfidenceBadge({ level }: { level: ConfidenceLevel }) {
  const styles: Record<ConfidenceLevel, string> = {
    High: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    "Needs Validation": "bg-rose-500/15 text-rose-300 border-rose-500/30",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        styles[level] || styles.Medium
      }`}
    >
      {level}
    </span>
  );
}

function HoverAskPill() {
  return (
    <span className="pointer-events-none inline-flex items-center gap-1 rounded-full border border-brand-500/40 bg-slate-950/95 px-2.5 py-1 text-[11px] font-semibold text-brand-300 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
      <MessageSquarePlus className="h-3 w-3 text-brand-400" />
      Click for further information
    </span>
  );
}

export default function ReportView({
  idea,
  isDemo,
  qaMessages,
  onIdeaUpdated,
  onNewQaMessages,
  onBackToHistory,
}: ReportViewProps) {
  const [assumptions, setAssumptions] = useState<IdeaAssumptions>(
    idea.assumptions
  );
  const [savingAssumptions, setSavingAssumptions] = useState(false);
  const [estStartCustomers, setEstStartCustomers] = useState(35);
  const [estFixedCost, setEstFixedCost] = useState(12000);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(idea.title);
  const [editDescription, setEditDescription] = useState(idea.description);
  const [editSegment, setEditSegment] = useState(idea.targetSegment);
  const [reanalyzing, setReanalyzing] = useState(false);

  const [drawerState, setDrawerState] = useState<{
    open: boolean;
    sectionKey: string;
    sectionTitle: string;
    sectionContext: unknown;
  }>({
    open: false,
    sectionKey: "general",
    sectionTitle: "Market Viability Report",
    sectionContext: idea.report,
  });

  const { report } = idea;

  const scoreChartData = [
    { name: "Demand", value: report.scores.demand, color: "#3b82f6" },
    { name: "Comp. Gap", value: report.scores.competitionGap, color: "#8b5cf6" },
    { name: "Purchasing", value: report.scores.purchasingPower, color: "#10b981" },
    { name: "Execution", value: report.scores.executionRisk, color: "#f59e0b" },
  ];

  // Simulated 6-month unit economics projection driven by editable Price Point & sliders
  const growthMultiplier =
    assumptions.incomeTier === "affluent"
      ? 1.22
      : assumptions.incomeTier === "budget"
        ? 1.32
        : 1.27;
  const variableCostPerUnit = Math.round(assumptions.pricePoint * 0.35);

  const unitEconomicsData = Array.from({ length: 6 }, (_, idx) => {
    const month = `M${idx + 1}`;
    const customers = Math.round(
      estStartCustomers * Math.pow(growthMultiplier, idx)
    );
    const revenue = customers * assumptions.pricePoint;
    const totalCost = estFixedCost + customers * variableCostPerUnit;
    return {
      month,
      customers,
      Revenue: revenue,
      Cost: totalCost,
    };
  });

  const breakEvenMonth =
    unitEconomicsData.find((d) => d.Revenue >= d.Cost)?.month || "Beyond M6";

  async function saveAssumptions(next: IdeaAssumptions) {
    setAssumptions(next);
    setSavingAssumptions(true);
    try {
      const res = await fetch(`/api/ideas/${idea.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assumptions: next,
          demoIdea: isDemo ? idea : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.idea) {
        onIdeaUpdated(data.idea);
      }
    } finally {
      setSavingAssumptions(false);
    }
  }

  function toggleSectionStatus(section: string, status: "approved" | "flagged") {
    const current = assumptions.approvedSections[section];
    const nextStatus = current === status ? "pending" : status;
    const next: IdeaAssumptions = {
      ...assumptions,
      approvedSections: {
        ...assumptions.approvedSections,
        [section]: nextStatus,
      },
    };
    saveAssumptions(next);
  }

  function toggleRejectCompetitor(compId: string) {
    const exists = assumptions.rejectedCompetitorIds.includes(compId);
    const nextIds = exists
      ? assumptions.rejectedCompetitorIds.filter((id) => id !== compId)
      : [...assumptions.rejectedCompetitorIds, compId];
    saveAssumptions({
      ...assumptions,
      rejectedCompetitorIds: nextIds,
    });
  }

  async function toggleChecklistItem(itemId: string) {
    const nextChecklist = idea.validationChecklist.map((item) =>
      item.id === itemId ? { ...item, done: !item.done } : item
    );
    const res = await fetch(`/api/ideas/${idea.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        validationChecklist: nextChecklist,
        demoIdea: isDemo ? idea : undefined,
      }),
    });
    const data = await res.json();
    if (res.ok && data.idea) {
      onIdeaUpdated(data.idea);
    }
  }

  async function handleReanalyzeIdea(e: React.FormEvent) {
    e.preventDefault();
    setReanalyzing(true);
    try {
      const res = await fetch(`/api/ideas/${idea.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reanalyze: true,
          title: editTitle,
          description: editDescription,
          targetSegment: editSegment,
          targetLocation: assumptions.targetLocation,
          pricePoint: assumptions.pricePoint,
          incomeTier: assumptions.incomeTier,
          demoIdea: isDemo ? idea : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.idea) {
        onIdeaUpdated(data.idea);
        setAssumptions(data.idea.assumptions);
        setEditModalOpen(false);
      }
    } finally {
      setReanalyzing(false);
    }
  }

  function openAskDrawer(
    sectionKey: string,
    sectionTitle: string,
    sectionContext: unknown
  ) {
    setDrawerState({
      open: true,
      sectionKey,
      sectionTitle,
      sectionContext,
    });
  }

  const completedChecklist = idea.validationChecklist.filter((c) => c.done).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHistory}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-brand-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {isDemo ? "Analyze Another Idea" : "Back to Idea History"}
        </button>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setEditTitle(idea.title);
              setEditDescription(idea.description);
              setEditSegment(idea.targetSegment);
              setEditModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/40 bg-brand-500/15 px-3 py-1 font-semibold text-brand-300 transition hover:bg-brand-500/25"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Idea &amp; Re-Analyze
          </button>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 font-medium text-slate-300">
            Model: {report.aiModelUsed}
          </span>
          <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 font-medium text-slate-300">
            Capital: {idea.capitalRequired}
          </span>
        </div>
      </div>

      {/* Executive Viability Banner */}
      <div
        onClick={() =>
          openAskDrawer("general", "Executive Summary & Strategy", report)
        }
        className="group relative grid cursor-pointer gap-6 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl transition hover:border-brand-500/50 hover:shadow-brand-500/5 lg:grid-cols-3"
      >
        <div className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-brand-500/30 bg-brand-500/15 px-2.5 py-0.5 text-xs font-semibold text-brand-300">
                {assumptions.targetLocation}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                ₹{assumptions.pricePoint}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-200">
                {assumptions.incomeTier} tier
              </span>
            </div>
            <HoverAskPill />
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold text-white">
            {idea.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {report.summary}
          </p>

          <p className="mt-4 text-xs text-slate-400">
            {qaMessages.length} saved Q&A messages on this idea
          </p>
        </div>

        {/* Score & Chart */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Viability Score
              </p>
              <p className="text-4xl font-black text-white">
                {idea.viabilityScore}
                <span className="text-base font-semibold text-slate-500">
                  /100
                </span>
              </p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                idea.viabilityScore >= 75
                  ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                  : idea.viabilityScore >= 55
                    ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                    : "border-rose-500/30 bg-rose-500/15 text-rose-300"
              }`}
            >
              {idea.viabilityScore >= 75
                ? "Strong Potential"
                : idea.viabilityScore >= 55
                  ? "Moderate — Validate"
                  : "High Risk"}
            </span>
          </div>

          <div className="mt-3 h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={scoreChartData}
                margin={{ top: 4, right: 4, left: -24, bottom: 0 }}
              >
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "0.75rem",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {scoreChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Interactive Review, Correct & Approve Panel */}
      <div className="rounded-2xl border border-brand-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-brand-950/30 p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-brand-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Review, Correct & Approve Assumptions
              </h2>
              <p className="text-xs text-slate-400">
                Edit target city, price point, or income tier below—the Viability Score and insights recalculate in real time.
              </p>
            </div>
          </div>
          {savingAssumptions && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Recalculating...
            </span>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Target City / Region
            </label>
            <input
              type="text"
              value={assumptions.targetLocation}
              onChange={(e) =>
                setAssumptions({ ...assumptions, targetLocation: e.target.value })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Price Point (₹)
            </label>
            <input
              type="number"
              min={10}
              value={assumptions.pricePoint}
              onChange={(e) =>
                setAssumptions({
                  ...assumptions,
                  pricePoint: Number(e.target.value) || 0,
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Income Tier
            </label>
            <select
              value={assumptions.incomeTier}
              onChange={(e) =>
                setAssumptions({
                  ...assumptions,
                  incomeTier: e.target.value as "budget" | "middle" | "affluent",
                })
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white focus:border-brand-500 focus:outline-none"
            >
              <option value="budget">Budget</option>
              <option value="middle">Middle Income</option>
              <option value="affluent">Affluent</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => saveAssumptions(assumptions)}
              disabled={savingAssumptions}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:bg-brand-500 disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" />
              Recalculate Score
            </button>
          </div>
        </div>
      </div>

      {/* Simulated 6-Month Unit Economics & Break-Even Projection */}
      <section
        onClick={() =>
          openAskDrawer(
            "unit_economics",
            "Simulated 6-Month Unit Economics & Break-Even",
            {
              pricePoint: assumptions.pricePoint,
              estStartCustomers,
              estFixedCost,
              breakEvenMonth,
              projection: unitEconomicsData,
            }
          )
        }
        className="group cursor-pointer rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-6 shadow-xl transition hover:border-brand-500/50"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <LineChartIcon className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Simulated 6-Month Unit Economics & Break-Even Projection
              </h2>
              <p className="text-xs text-slate-400">
                Interactive estimate (not historical sales) — updates live with your ₹{assumptions.pricePoint} price point and sliders.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
              Est. Break-Even: {breakEvenMonth}
            </span>
            <HoverAskPill />
          </div>
        </div>

        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-4 grid gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 sm:grid-cols-2"
        >
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Month-1 Customers</span>
              <span className="text-brand-300">{estStartCustomers} buyers</span>
            </div>
            <input
              type="range"
              min={10}
              max={200}
              step={5}
              value={estStartCustomers}
              onChange={(e) => setEstStartCustomers(Number(e.target.value))}
              className="mt-2 w-full accent-brand-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Est. Monthly Fixed Cost</span>
              <span className="text-purple-300">₹{estFixedCost.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={2000}
              max={60000}
              step={1000}
              value={estFixedCost}
              onChange={(e) => setEstFixedCost(Number(e.target.value))}
              className="mt-2 w-full accent-purple-500"
            />
          </div>
        </div>

        <div className="mt-4 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={unitEconomicsData}
              margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#f8fafc",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="Revenue"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#revGrad)"
              />
              <Area
                type="monotone"
                dataKey="Cost"
                stroke="#f43f5e"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#costGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Demographics & Purchasing Power + Evidence */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Demographics Card */}
        <section
          onClick={() =>
            openAskDrawer(
              "demographics",
              "Demographics & Purchasing Power",
              report.demographics
            )
          }
          className="group relative cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl transition hover:border-brand-500/50 hover:shadow-brand-500/5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-brand-400" />
              <h2 className="text-lg font-bold text-white">
                Demographics & Purchasing Power
              </h2>
            </div>
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => toggleSectionStatus("demographics", "approved")}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  assumptions.approvedSections.demographics === "approved"
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => toggleSectionStatus("demographics", "flagged")}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  assumptions.approvedSections.demographics === "flagged"
                    ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                Flag
              </button>
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-300">
            {report.demographics.overview}
          </p>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <dt className="text-xs font-semibold text-slate-400">
                Age & Income Profile
              </dt>
              <dd className="mt-0.5 font-medium text-slate-100">
                {report.demographics.ageGroup} • {report.demographics.incomeProfile}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <dt className="text-xs font-semibold text-slate-400">
                Geographical Demand
              </dt>
              <dd className="mt-0.5 text-slate-200">
                {report.demographics.geoDemand}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
              <dt className="text-xs font-semibold text-slate-400">
                Purchasing Power Fit
              </dt>
              <dd className="mt-0.5 text-slate-200">
                {report.demographics.purchasingPowerNote}
              </dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {report.demographics.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-brand-500/25 bg-brand-500/10 px-2.5 py-1 text-xs font-medium text-brand-300"
                >
                  {interest}
                </span>
              ))}
            </div>
            <HoverAskPill />
          </div>
        </section>

        {/* Evidence & Sources Card */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white">
                Evidence & Sources (Anti-Hallucination)
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {report.evidence.map((ev) => (
              <div
                key={ev.id}
                onClick={() => openAskDrawer("evidence", ev.claim, ev)}
                className="group cursor-pointer rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-brand-500/50 hover:bg-slate-950"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100">
                    {ev.claim}
                  </span>
                  <ConfidenceBadge level={ev.confidence} />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {ev.snippet}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <a
                    href={ev.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-400 hover:underline"
                  >
                    {ev.sourceTitle}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <HoverAskPill />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Competitor & Review Intelligence */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-purple-400" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Competitors & Customer Review Intelligence
              </h2>
              <p className="text-xs text-slate-400">
                Reject irrelevant competitors to immediately update your Competition Gap score.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleSectionStatus("competitors", "approved")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                assumptions.approvedSections.competitors === "approved"
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {report.competitors.map((comp) => {
            const rejected = assumptions.rejectedCompetitorIds.includes(comp.id);
            return (
              <div
                key={comp.id}
                onClick={() =>
                  openAskDrawer(
                    "competitors",
                    `Competitor: ${comp.name}`,
                    comp
                  )
                }
                className={`group flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition hover:border-brand-500/50 ${
                  rejected
                    ? "border-slate-800 bg-slate-950/40 opacity-50"
                    : "border-slate-800 bg-slate-950/80"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                        {comp.type}
                      </span>
                      <h3
                        className={`mt-1 font-bold text-white ${
                          rejected ? "line-through" : ""
                        }`}
                      >
                        {comp.name}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-amber-400">
                      {comp.rating}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-slate-300">
                    Pricing:{" "}
                    <span className="font-normal text-slate-400">
                      {comp.pricing}
                    </span>
                  </p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">
                      Strengths:{" "}
                    </span>
                    {comp.strengths}
                  </p>
                  <div className="mt-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-2.5 text-xs text-rose-200">
                    <span className="font-semibold text-rose-300">
                      Review Pain Points:{" "}
                    </span>
                    {comp.reviewPainPoints}
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex justify-end">
                    <HoverAskPill />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleRejectCompetitor(comp.id);
                    }}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      rejected
                        ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                    }`}
                  >
                    {rejected ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore Competitor
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" />
                        Reject as Irrelevant
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Underserved Opportunities */}
        <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-emerald-300">
            Underserved Market Opportunities
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm text-emerald-100">
            {report.underservedOpportunities.map((opp, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{opp}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Risks & Strategies */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              Key Risks & Mitigation Strategies
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleSectionStatus("risks", "approved")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                assumptions.approvedSections.risks === "approved"
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {report.risksAndStrategies.map((r) => (
            <div
              key={r.id}
              onClick={() => openAskDrawer("risks", `Risk: ${r.title}`, r)}
              className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-4 transition hover:border-brand-500/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                      r.severity === "High"
                        ? "border-rose-500/30 bg-rose-500/15 text-rose-300"
                        : "border-amber-500/30 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {r.severity} Risk
                  </span>
                  <ConfidenceBadge level={r.confidence} />
                </div>
                <h3 className="mt-2 font-bold text-white">{r.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{r.risk}</p>
                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900 p-2.5 text-xs text-slate-200">
                  <span className="font-semibold text-brand-300">Strategy: </span>
                  {r.mitigation}
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <HoverAskPill />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Actionable Demand Validation Playbook */}
      <section
        onClick={() =>
          openAskDrawer(
            "validation",
            "Demand Validation Playbook",
            report.validationPlaybook
          )
        }
        className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl transition hover:border-brand-500/50"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-brand-400" />
            <div>
              <h2 className="text-lg font-bold text-white">
                Actionable Demand Validation Playbook
              </h2>
              <p className="text-xs text-slate-400">
                {completedChecklist}/{idea.validationChecklist.length} experiments completed — progress saves automatically to Idea History.
              </p>
            </div>
          </div>

          <HoverAskPill />
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          {/* Interactive Validation Checklist */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
              1. Validation Experiment Checklist
            </h3>
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 space-y-2.5"
            >
              {idea.validationChecklist.map((item) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    item.done
                      ? "border-emerald-500/30 bg-emerald-500/10"
                      : "border-slate-800 bg-slate-950/70 hover:bg-slate-950"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleChecklistItem(item.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-brand-500 focus:ring-brand-500"
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.done
                          ? "text-slate-500 line-through"
                          : "text-slate-100"
                      }`}
                    >
                      {item.task}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Channel: {item.channel}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            {/* Landing Page Smoke Test */}
            <h3 className="mt-5 text-xs font-bold uppercase tracking-wide text-slate-400">
              2. Landing-Page Smoke Test Copy
            </h3>
            <div className="mt-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
              <p className="text-sm font-bold text-indigo-200">
                {report.validationPlaybook.landingPageTest.headline}
              </p>
              <p className="mt-1 text-xs text-indigo-300/90">
                {report.validationPlaybook.landingPageTest.subheadline}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                  CTA: {report.validationPlaybook.landingPageTest.cta}
                </span>
                <span className="text-[11px] font-medium text-indigo-300">
                  {report.validationPlaybook.landingPageTest.targetMetric}
                </span>
              </div>
            </div>
          </div>

          {/* 5-Question Customer Interview Script */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
              3. 5-Question Customer Interview Script
            </h3>
            <ol className="mt-2.5 space-y-2.5">
              {report.validationPlaybook.interviewScript.map((q, idx) => (
                <li
                  key={idx}
                  className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-200"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-brand-500/30 bg-brand-500/15 text-xs font-bold text-brand-300">
                    {idx + 1}
                  </span>
                  <span>{q}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <QaDrawer
        open={drawerState.open}
        onClose={() => setDrawerState((prev) => ({ ...prev, open: false }))}
        ideaId={idea.id}
        isDemo={isDemo}
        demoMeta={{
          title: idea.title,
          targetLocation: assumptions.targetLocation,
          pricePoint: assumptions.pricePoint,
        }}
        sectionKey={drawerState.sectionKey}
        sectionTitle={drawerState.sectionTitle}
        sectionContext={drawerState.sectionContext}
        messages={qaMessages}
        onNewMessages={onNewQaMessages}
      />

      {/* Edit Idea & Re-Analyze Modal */}
      {editModalOpen && (
        <div
          onClick={() => setEditModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Edit Idea &amp; Regenerate Report
                </h3>
                <p className="text-xs text-slate-400">
                  Pivot your pitch or target segment—your validation checklist and Q&amp;A history stay intact.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleReanalyzeIdea} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Idea Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Problem &amp; Solution Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Target Customer Segment
                </label>
                <input
                  type="text"
                  required
                  value={editSegment}
                  onChange={(e) => setEditSegment(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reanalyzing}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
                >
                  {reanalyzing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Regenerating...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Update Idea &amp; Regenerate Report
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
