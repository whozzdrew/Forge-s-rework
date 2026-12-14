"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function ContactEmailCopy({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="btn btn-secondary btn-sm mono"
      style={{ fontSize: 12.5 }}
    >
      {copied ? <Check size={13} style={{ color: "#30d158" }} /> : <Copy size={13} />}
      {copied ? "Copied email" : email}
    </button>
  );
}
