"use client";

import { FormEvent, useState } from "react";

export default function PasswordResetRequestForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/password-reset/request", { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Could not request a reset link. Please try again.");
      } else {
        setMessage(result.message);
      }
    } catch {
      setError("Password recovery is temporarily unavailable. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {message && <p role="status" className="text-[12px] leading-5 text-green-800">{message}</p>}
      {error && <p role="alert" className="text-[12px] leading-5 text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-12 w-full items-center justify-center rounded-full bg-[#171717] px-5 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-[#8d7041] disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Sending link…" : "Send password reset link"}
      </button>
    </form>
  );
}
