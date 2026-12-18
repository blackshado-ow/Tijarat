"use client";

import React, { useEffect, useState, useCallback } from "react";
import Navbar, { AuthUser } from "@/components/Navbar";
import AuthModal from "@/components/AuthModal";
import LoginPage from "@/components/LoginPage";
import IdeaIntakeForm from "@/components/IdeaIntakeForm";
import ReportView from "@/components/ReportView";
import IdeaHistoryView from "@/components/IdeaHistoryView";
import { IdeaRecord, QaMessageRecord } from "@/types/vyvsay";
import { Loader2 } from "lucide-react";

export default function HomePage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [demoLoading, setDemoLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [activeView, setActiveView] = useState<"new" | "report" | "history">(
    "new"
  );
  const [ideas, setIdeas] = useState<IdeaRecord[]>([]);
  const [activeIdea, setActiveIdea] = useState<IdeaRecord | null>(null);
  const [activeQaMessages, setActiveQaMessages] = useState<QaMessageRecord[]>(
    []
  );

  const countUniqueTitles = (list: IdeaRecord[]) =>
    new Set(list.map((i) => i.title.trim().toLowerCase())).size;

  const loadIdeas = useCallback(async () => {
    const res = await fetch("/api/ideas");
    if (!res.ok) return [];
    const data = await res.json();
    const list: IdeaRecord[] = data.ideas || [];
    setIdeas(list);
    setUser((prev) =>
      prev ? { ...prev, uniqueIdeaCount: countUniqueTitles(list) } : prev
    );
    return list;
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          await loadIdeas();
        }
      } finally {
        setBootLoading(false);
      }
    }
    init();
  }, [loadIdeas]);

  async function handleDemoLogin() {
    setDemoLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.user) {
        setUser(data.user);
        setIdeas([]);
        setActiveIdea(null);
        setActiveQaMessages([]);
        setActiveView("new");
      }
    } finally {
      setDemoLoading(false);
    }
  }

  async function handleAuthSuccess(loggedInUser: AuthUser) {
    setUser(loggedInUser);
    const list = await loadIdeas();
    if (list.length > 0) {
      setActiveView("history");
    } else {
      setActiveView("new");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setIdeas([]);
    setActiveIdea(null);
    setActiveQaMessages([]);
    setActiveView("new");
  }

  async function handleSelectIdea(ideaId: string, ideaListOverride?: IdeaRecord[]) {
    const sourceList = ideaListOverride ?? ideas;
    const localMatch = sourceList.find((i) => i.id === ideaId);
    if (localMatch) {
      setActiveIdea(localMatch);
      setActiveView("report");
    }

    try {
      const res = await fetch(`/api/ideas/${ideaId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.idea) {
        setActiveIdea(data.idea);
        setActiveQaMessages(data.qaMessages || []);
        setActiveView("report");
      }
    } catch {
      // Keep localMatch if network hiccups
    }
  }

  function handleIdeaCreated(newIdea: IdeaRecord) {
    if (!user?.isDemo) {
      setIdeas((prev) => {
        const filtered = prev.filter((i) => i.id !== newIdea.id);
        const next = [newIdea, ...filtered];
        setUser((u) =>
          u ? { ...u, uniqueIdeaCount: countUniqueTitles(next) } : u
        );
        return next;
      });
    }
    setActiveIdea(newIdea);
    setActiveQaMessages([]);
    setActiveView("report");
  }

  function handleIdeaUpdated(updated: IdeaRecord) {
    setActiveIdea(updated);
    setIdeas((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  }

  function handleNewQaMessages(msgs: QaMessageRecord[]) {
    setActiveQaMessages((prev) => [...prev, ...msgs]);
    if (activeIdea) {
      const nextCount = (activeIdea.qaCount ?? 0) + msgs.length;
      const updated = { ...activeIdea, qaCount: nextCount };
      setActiveIdea(updated);
      setIdeas((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    }
  }

  async function handleDeleteIdea(ideaId: string) {
    const res = await fetch(`/api/ideas/${ideaId}`, { method: "DELETE" });
    if (!res.ok) return;
    const next = ideas.filter((i) => i.id !== ideaId);
    setIdeas(next);
    setUser((prev) =>
      prev ? { ...prev, uniqueIdeaCount: countUniqueTitles(next) } : prev
    );
    if (activeIdea?.id === ideaId) {
      setActiveIdea(null);
      setActiveView("history");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        user={user}
        activeView={activeView}
        onNavigate={(view) => {
          if (view === "history" && !user) {
            setAuthModalOpen(true);
            return;
          }
          setActiveView(view);
        }}
        onOpenAuth={() => setAuthModalOpen(true)}
        onDemoLogin={handleDemoLogin}
        onLogout={handleLogout}
        demoLoading={demoLoading}
      />

      <main className="px-4 py-8 sm:px-6">
        {bootLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
          </div>
        ) : !user ? (
          <LoginPage
            onSuccess={handleAuthSuccess}
            onDemoLogin={handleDemoLogin}
            demoLoading={demoLoading}
          />
        ) : activeView === "report" && activeIdea ? (
          <ReportView
            key={activeIdea.id}
            idea={activeIdea}
            isDemo={Boolean(user.isDemo)}
            qaMessages={activeQaMessages}
            onIdeaUpdated={handleIdeaUpdated}
            onNewQaMessages={handleNewQaMessages}
            onBackToHistory={() =>
              setActiveView(user.isDemo ? "new" : "history")
            }
          />
        ) : activeView === "history" && !user.isDemo ? (
          <IdeaHistoryView
            ideas={ideas}
            onSelectIdea={(id) => handleSelectIdea(id)}
            onNewIdea={() => setActiveView("new")}
            onDeleteIdea={handleDeleteIdea}
          />
        ) : (
          <IdeaIntakeForm
            isAuthenticated={Boolean(user)}
            onRequireAuth={() => setAuthModalOpen(true)}
            onDemoLogin={handleDemoLogin}
            onIdeaCreated={handleIdeaCreated}
          />
        )}
      </main>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
        onDemoLogin={handleDemoLogin}
        demoLoading={demoLoading}
      />
    </div>
  );
}
