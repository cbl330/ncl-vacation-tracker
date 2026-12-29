"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type CardView = "grid" | "list";

const STORAGE_KEY = "ncl-vacation-card-view";

type CardViewContextValue = {
  view: CardView;
  setView: (view: CardView) => void;
};

const CardViewContext = createContext<CardViewContextValue | null>(null);

export function CardViewProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<CardView>("grid");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "grid" || stored === "list") setView(stored);
  }, []);

  function updateView(next: CardView) {
    setView(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }

  return <CardViewContext.Provider value={{ view, setView: updateView }}>{children}</CardViewContext.Provider>;
}

export function useCardView() {
  const context = useContext(CardViewContext);
  if (!context) throw new Error("useCardView must be used within CardViewProvider");
  return context;
}

export function cardGridClass(view: CardView) {
  return view === "grid" ? "grid grid-cols-1 gap-4 lg:grid-cols-3" : "grid grid-cols-1 gap-4";
}

export function ViewToggle() {
  const { view, setView } = useCardView();

  return (
    <div className="hidden shrink-0 rounded-full border border-line bg-white p-1 lg:inline-flex" role="group" aria-label="Card layout">
      <button
        type="button"
        className={`view-toggle rounded-full px-3 py-1.5 text-sm font-bold ${view === "grid" ? "bg-teal" : "bg-transparent"}`}
        aria-pressed={view === "grid"}
        onClick={() => setView("grid")}
      >
        Grid
      </button>
      <button
        type="button"
        className={`view-toggle rounded-full px-3 py-1.5 text-sm font-bold ${view === "list" ? "bg-teal" : "bg-transparent"}`}
        aria-pressed={view === "list"}
        onClick={() => setView("list")}
      >
        List
      </button>
    </div>
  );
}
