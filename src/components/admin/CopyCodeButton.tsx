"use client";

import { Button } from "@/components/ui/Button";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

type Props = {
  code: string;
  className?: string;
};

export function CopyCodeButton({ code, className }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="md"
      className={className}
      onClick={handleCopy}
      aria-label="Freischaltcode kopieren"
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? "Kopiert" : "Kopieren"}
    </Button>
  );
}
