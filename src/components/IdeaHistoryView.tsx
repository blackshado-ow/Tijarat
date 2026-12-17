"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowRight,
  GitCompare,
  PlusCircle,
  Trash2,
  MapPin,
  IndianRupee,
  CheckSquare,
  MessageSquare,
  X,
} from "lucide-react";
import { IdeaRecord } from "@/types/vyvsay";

interface IdeaHistoryViewProps {
  ideas: IdeaRecord[];
  onSelectIdea: (ideaId: string) => void;
  onNewIdea: () => void;
  onDeleteIdea: (ideaId: string) => void;
}

export default function IdeaHistoryView({
  ideas,
  onSelectIdea,
  onNewIdea,
  onDeleteIdea,
}: IdeaHistoryViewProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }

  const comparedIdeas = ideas.filter((i) => selectedIds.includes(i.id));

  const compareChartData =
    comparedIdeas.length === 2
      ? [
          {
            metric: "Viability",
            [comparedIdeas[0].title.slice(0, 18)]: comparedIdeas[0].viabilityScore,
            [comparedIdeas[1].title.slice(0, 18)]: comparedIdeas[1].viabilityScore,
          },
          {
            metric: "Demand",
            [comparedIdeas[0].title.slice(0, 18)]: comparedIdeas[0].demandScore,
            [comparedIdeas[1].title.slice(0, 18)]: comparedIdeas[1].demandScore,
          },
          {
            metric: "Comp. Gap",
            [comparedIdeas[0].title.slice(0, 18)]:
              comparedIdeas[0].competitionGapScore,
            [comparedIdeas[1].title.slice(0, 18)]:
              comparedIdeas[1].competitionGapScore,
          },
          {
            metric: "Purchasing",
            [comparedIdeas[0].title.slice(0, 18)]:
              comparedIdeas[0].purchasingPowerScore,
            [comparedIdeas[1].title.slice(0, 18)]:
              comparedIdeas[1].purchasingPowerScore,
          },
          {
            metric: "Execution",
            [comparedIdeas[0].title.slice(0, 18)]:
              comparedIdeas[0].executionRiskScore,
            [comparedIdeas[1].title.slice(0, 18)]:
              comparedIdeas[1].executionRiskScore,
          },
        ]
      : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            Idea History (
            {new Set(ideas.map((i) => i.title.trim().toLowerCase())).size} Unique
            Ideas)
          </h1>
          <p className="text-sm text-slate-400">
            Revisit any market viability report, track validation progress, or select 2 ideas to compare side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ideas.length >= 2 && (
            <button
              type="button"
              disabled={selectedIds.length !== 2}
              onClick={() => setShowCompare((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                selectedIds.length === 2
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500"
                  : "cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500"
              }`}
            >
              <GitCompare className="h-4 w-4" />
              {showCompare
                ? "Hide Comparison"
                : `Compare 2 Ideas (${selectedIds.length}/2)`}
            </button>
          )}

          <button
            type="button"
            onClick={onNewIdea}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-500"
          >
            <PlusCircle className="h-4 w-4" />
            Analyze New Idea
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison View */}
      {showCompare && comparedIdeas.length === 2 && (
        <div className="rounded-2xl border border-indigo-500/40 bg-slate-900/95 p-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">
                Side-by-Side Idea Comparison
              </h2>
              <p className="text-xs text-slate-400">
                Comparing Demand, Competition Gap, Purchasing Power, Execution & Capital Required
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCompare(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareChartData}>
                  <XAxis dataKey="metric" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "0.75rem",
                      color: "#f8fafc",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: "#cbd5e1" }} />
                  <Bar
                    dataKey={comparedIdeas[0].title.slice(0, 18)}
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey={comparedIdeas[1].title.slice(0, 18)}
                    fill="#8b5cf6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Dimension</th>
                    <th className="py-2 pr-3 font-bold text-brand-400">
                      {comparedIdeas[0].title}
                    </th>
                    <th className="py-2 font-bold text-purple-400">
                      {comparedIdeas[1].title}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-slate-400">
                      Viability Score
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-white">
                      {comparedIdeas[0].viabilityScore}/100
                    </td>
                    <td className="py-2.5 font-bold text-white">
                      {comparedIdeas[1].viabilityScore}/100
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-slate-400">
                      Target Market
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">
                      {comparedIdeas[0].assumptions.targetLocation}
                    </td>
                    <td className="py-2.5 text-slate-300">
                      {comparedIdeas[1].assumptions.targetLocation}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-slate-400">
                      Price Point
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">
                      ₹{comparedIdeas[0].assumptions.pricePoint}
                    </td>
                    <td className="py-2.5 text-slate-300">
                      ₹{comparedIdeas[1].assumptions.pricePoint}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-slate-400">
                      Capital Required
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">
                      {comparedIdeas[0].capitalRequired}
                    </td>
                    <td className="py-2.5 text-slate-300">
                      {comparedIdeas[1].capitalRequired}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-medium text-slate-400">
                      Validation Done
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">
                      {comparedIdeas[0].validationChecklist.filter((c) => c.done).length}/
                      {comparedIdeas[0].validationChecklist.length}
                    </td>
                    <td className="py-2.5 text-slate-300">
                      {comparedIdeas[1].validationChecklist.filter((c) => c.done).length}/
                      {comparedIdeas[1].validationChecklist.length}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Ideas Grid */}
      {ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/60 p-10 text-center">
          <p className="text-base font-semibold text-slate-200">
            No business ideas analyzed yet
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Run your first market viability analysis to populate your profile history.
          </p>
          <button
            type="button"
            onClick={onNewIdea}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
          >
            <PlusCircle className="h-4 w-4" />
            Analyze First Idea
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {ideas.map((idea) => {
            const checked = selectedIds.includes(idea.id);
            const doneCount = idea.validationChecklist.filter((c) => c.done).length;
            return (
              <div
                key={idea.id}
                onClick={() => onSelectIdea(idea.id)}
                className={`flex cursor-pointer flex-col justify-between rounded-2xl border bg-gradient-to-br from-slate-900 to-slate-950 p-5 shadow-lg transition hover:border-brand-400/60 hover:shadow-brand-500/10 ${
                  checked
                    ? "border-indigo-500 ring-2 ring-indigo-500/20"
                    : "border-slate-800"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-400"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(idea.id)}
                        className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-indigo-500 focus:ring-indigo-500"
                      />
                      Compare
                    </label>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        idea.viabilityScore >= 75
                          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          : idea.viabilityScore >= 55
                            ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
                            : "border-rose-500/30 bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      Score: {idea.viabilityScore}/100
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-bold text-white">
                    {idea.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">
                    {idea.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-brand-400" />
                      {idea.assumptions.targetLocation}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <IndianRupee className="h-3.5 w-3.5 text-brand-400" />
                      {idea.assumptions.pricePoint}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckSquare className="h-3.5 w-3.5 text-emerald-400" />
                      {doneCount}/{idea.validationChecklist.length} validated
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5 text-purple-400" />
                      {idea.qaCount ?? 0} Q&As
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteIdea(idea.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectIdea(idea.id);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-brand-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition hover:brightness-110"
                  >
                    Open Report
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
