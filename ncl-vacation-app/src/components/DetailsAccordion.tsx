"use client";

import { useId, useState } from "react";

export function DetailsAccordion({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={`w-full px-4 pb-4 ${open ? "self-start" : "self-end"}`}>
      <div className="border-t border-line pt-3">
        <button
          type="button"
          className="details-toggle flex w-full items-center justify-between bg-transparent py-1 text-sm font-bold"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
        >
          <span>{open ? "Hide details" : "Show details"}</span>
          <span aria-hidden="true">{open ? "▴" : "▾"}</span>
        </button>
        {open ? (
          <div id={panelId} className="mt-3">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  );
}
