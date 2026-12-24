"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Built on the native <dialog>, so Escape closes it, Tab stays inside, and
 * focus goes back to the button that opened it.
 */
export function Dialog({
  isOpen,
  labelledBy,
  onClose,
  children,
}: {
  isOpen: boolean;
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !isOpen) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(30rem,calc(100%-2.5rem))] rounded-sm bg-white p-8 text-navy backdrop:bg-navy/60"
    >
      {isOpen && children}
    </dialog>
  );
}
