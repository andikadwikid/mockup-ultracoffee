"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [message, setMessage] = useState(label);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied");
    } catch {
      setMessage("Copy failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(label), 2000);
  }

  return (
    <Button onClick={copy} className="min-w-33">
      <span aria-live="polite">{message}</span>
    </Button>
  );
}
