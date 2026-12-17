"use client";

import React, { useState } from "react";
import {
  Compass,
  Sparkles,
  Lock,
  Mail,
  User,
  ShieldCheck,
  TrendingUp,
  MessageSquareText,
  ArrowRight,
} from "lucide-react";
import { AuthUser } from "./Navbar";

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
  onDemoLogin: () => Promise<void>;
  demoLoading?: boolean;
}

export default function LoginPage({
  onSuccess,
  onDemoLogin,
  demoLoading,
}: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      onSuccess(data.user);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-76px)] max-w-6xl items-center py-8">
      {/* Ambient gradient glow */}
      <div className="pointer-events-none absolute -top-10 left-1/4 h-72 w-72 rounded-full bg-brand-600/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-purple-600/20 blur-3xl" />

      <div className="relative grid w-full items-center gap-8 lg:grid-cols-2">
        {/* Left: Brand & Value Prop */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-gradient-to-r from-brand-500/15 to-purple-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200">
            <Compass className="h-4 w-4 text-brand-400" />
            Tijarat — AI-Powered Market Viability Agent
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Validate demand{" "}
            <span className="bg-gradient-to-r from-brand-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              before you build.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Analyze customer demographics, regional purchasing power,
            competitor pricing, and review pain points—while keeping full
            human control over every assumption.
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-3.5">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-xs font-bold text-white">
                Live Viability Score
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Edit assumptions & recalculate in real time
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-3.5">
              <ShieldCheck className="h-5 w-5 text-brand-400" />
              <p className="mt-2 text-xs font-bold text-white">
                Evidence Grounded
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Source snippets & confidence badges
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-3.5">
              <MessageSquareText className="h-5 w-5 text-purple-400" />
              <p className="mt-2 text-xs font-bold text-white">
                Click-to-Ask AI
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Hover any card to drill down deeper
              </p>
            </div>
          </div>
        </div>

        {/* Right: Login / Signup Card */}
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/95 to-slate-950/95 p-6 shadow-2xl shadow-black/50 sm:p-8">
          <h2 className="text-xl font-bold text-white">
            {mode === "login"
              ? "Welcome back to Tijarat"
              : "Create your Founder Account"}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Sign in to access your Profile, Unique Idea Count & Idea History.
          </p>

          {/* 1-Click Instant Demo */}
          <button
            type="button"
            onClick={onDemoLogin}
            disabled={demoLoading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:brightness-110 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {demoLoading
              ? "Loading Demo Account..."
              : "1-Click Guest / Instant Demo (Pre-seeded Ideas)"}
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] font-medium text-slate-500">
            <div className="h-px flex-1 bg-slate-800" />
            OR USE EMAIL & PASSWORD
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          <div className="mb-4 flex rounded-xl border border-slate-800 bg-slate-950 p-1 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2 transition ${
                mode === "login"
                  ? "bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2 transition ${
                mode === "register"
                  ? "bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Riya Sharma"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="founder@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:brightness-110 disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In to Tijarat"
                  : "Create Account & Start"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
