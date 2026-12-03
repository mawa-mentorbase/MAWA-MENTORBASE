"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/** Uses the native dialog element: focus trapping and Escape-to-close come built in. */
export function Modal({ title, subtitle, onClose, children }: {
  title: string; subtitle: string; onClose: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-0 mt-auto w-full max-w-full max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-white p-0 text-navy shadow-2xl backdrop:bg-navy-deep/70 sm:m-auto sm:max-w-lg sm:rounded-2xl"
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 bg-navy px-5 py-4 text-white">
        <div>
          <h2 id={titleId} className="text-lg font-bold">{title}</h2>
          <p className="text-sm text-white/80">{subtitle}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close form" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10">
          <X className="size-5" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
