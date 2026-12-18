"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Compass,
  LogOut,
  PlusCircle,
  Sparkles,
  User as UserIcon,
  ChevronRight,
} from "lucide-react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
  uniqueIdeaCount: number;
}

interface NavbarProps {
  user: AuthUser | null;
  activeView: "new" | "report" | "history";
  onNavigate: (view: "new" | "history") => void;
  onOpenAuth: () => void;
  onDemoLogin: () => void;
  onLogout: () => void;
  demoLoading?: boolean;
}

export default function Navbar({
  user,
  activeView,
  onNavigate,
  onOpenAuth,
  onDemoLogin,
  onLogout,
  demoLoading,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate("new")}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-indigo-600 text-white shadow-lg shadow-brand-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-white">
                Tijarat
              </span>
              <span className="hidden rounded-full border border-brand-500/30 bg-brand-500/10 px-2 py-0.5 text-[11px] font-semibold text-brand-300 sm:inline-block">
                AI Market Viability
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Informed decisions without letting AI decide for you
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate("new")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  activeView === "new"
                    ? "bg-brand-500/15 text-brand-300 border border-brand-500/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">New Idea</span>
              </button>

              {/* Profile Icon + Unique Idea Count Dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="Open profile menu"
                  className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 p-1 pr-3 shadow-sm transition hover:border-brand-500/50 hover:bg-slate-800"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-bold text-white">
                    {initials}
                  </div>
                  <span className="hidden text-sm font-medium text-slate-200 md:inline">
                    {user.name.split(" ")[0]}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-800 bg-slate-900 p-3 shadow-2xl shadow-black/60">
                    <div className="border-b border-slate-800 pb-3">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-white">{user.name}</p>
                        {user.isDemo && (
                          <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            Demo Mode
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{user.email}</p>
                    </div>

                    {/* Only show Unique Ideas & Idea History for logged-in accounts */}
                    {user.isDemo ? (
                      <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-left">
                        <p className="text-xs font-semibold text-amber-300">
                          Guest Demo Mode
                        </p>
                        <p className="mt-1 text-[11px] text-slate-300">
                          Demo ideas are not saved. Create an account or sign in to unlock Idea History &amp; Unique Idea tracking.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onLogout();
                          }}
                          className="mt-2.5 w-full rounded-lg bg-gradient-to-r from-brand-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
                        >
                          Sign In / Create Account
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate("history");
                        }}
                        className="mt-3 flex w-full items-center justify-between rounded-lg border border-brand-500/30 bg-brand-500/10 p-3 text-left transition hover:bg-brand-500/20"
                      >
                        <div>
                          <p className="text-xs font-medium text-brand-300">
                            Unique Ideas Analyzed
                          </p>
                          <p className="text-2xl font-bold text-white">
                            {user.uniqueIdeaCount}
                          </p>
                          <p className="text-[11px] text-brand-300/80">
                            Click to view Idea History &amp; Compare
                          </p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-brand-300" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-rose-400"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onDemoLogin}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {demoLoading ? "Loading Demo..." : "Instant Demo"}
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
              >
                <UserIcon className="h-4 w-4" />
                Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
