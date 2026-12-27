"use client";

import { useState } from "react";

export function DeleteButton({
  action,
  id,
}: {
  action: (form: FormData) => Promise<void>;
  id: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className="delete-link text-sm font-bold" onClick={() => setOpen(true)}>
        Delete
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-warning-title"
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-lg"
          >
            <p id="delete-warning-title" className="text-base font-bold text-navy">
              Are you sure you want to delete this item?
            </p>
            <form action={action} className="mt-4 grid grid-cols-2 gap-3">
              <input type="hidden" name="id" value={id} />
              <button type="button" className="btn-cancel" onClick={() => setOpen(false)}>
                No
              </button>
              <button type="submit" className="btn-danger">
                Yes
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
