"use client";

import { FormEvent, useState } from "react";
import { signOut } from "next-auth/react";

export default function AdminAccountForm({ currentEmail }: { currentEmail: string }) {
  const [email, setEmail] = useState(currentEmail);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, currentPassword, newPassword, confirmPassword }),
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

      <div className="border-t border-black/10 pt-5">
        <h2 className="font-serif text-xl">Change password</h2>
        <p className="mt-1 text-xs leading-5 text-black/50">Leave both new-password fields blank if you only want to change your email.</p>
      </div>

      <label className="block">
        <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">New password</span>
        <input
          type="password"
          name="newPassword"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          className="h-12 w-full border border-black/15 bg-transparent px-4 text-[13px] outline-none transition focus:border-[#a88851]"
        />
        <span className="mt-2 block text-[11px] text-black/45">Use at least 12 characters.</span>
      </label>

      <label className="block">
        <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">Confirm new password</span>
        <input
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          maxLength={72}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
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
      <p className="text-[11px] leading-5 text-black/45">You’ll be signed out after the update. Sign in again with your updated details.</p>
    </form>
  );
}
