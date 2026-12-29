"use client";

import { FormEvent, useState } from "react";
import { signOut } from "next-auth/react";

export default function AdminAccountForm({ currentEmail }: { currentEmail: string }) {
  const [email, setEmail] = useState(currentEmail);
  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, currentPassword }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Could not update your account. Please try again.");
        setIsSubmitting(false);
        return;
      }

      await signOut({ callbackUrl: "/admin/login?accountUpdated=1" });
    } catch {
      setError("Account update is temporarily unavailable. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6 border border-black/10 bg-[#fbfaf7] p-6 sm:p-8">
      <label className="block">
        <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">Admin email</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="h-12 w-full border border-black/15 bg-transparent px-4 text-[13px] outline-none transition focus:border-[#a88851]"
        />
      </label>

      <label className="block border-t border-black/10 pt-5">
        <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">Current password (required)</span>
        <input
          type="password"
          name="currentPassword"
          autoComplete="current-password"
          required
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          className="h-12 w-full border border-black/15 bg-transparent px-4 text-[13px] outline-none transition focus:border-[#a88851]"
        />
      </label>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="h-12 rounded-full bg-[#171717] px-6 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-[#8d7041] disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Saving…" : "Update account"}
      </button>
      <p className="text-[11px] leading-5 text-black/45">You’ll be signed out after changing your email. Sign in again with your updated email.</p>
    </form>
  );
}
