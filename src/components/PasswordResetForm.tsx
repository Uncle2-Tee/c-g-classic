"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function PasswordResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Could not reset your password. Request a new link and try again.");
      } else {
        setComplete(true);
      }
    } catch {
      setError("Password recovery is temporarily unavailable. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="mt-8 space-y-5">
        <p role="alert" className="text-[12px] leading-5 text-red-700">This reset link is incomplete. Request a new one.</p>
        <Link href="/admin/forgot-password" className="flex h-12 w-full items-center justify-center rounded-full bg-[#171717] px-5 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-[#8d7041]">
          Request a new link
        </Link>
      </div>
    );
  }

  if (complete) {
    return (
      <div className="mt-8 space-y-5">
        <p role="status" className="text-[12px] leading-5 text-green-800">Your password has been reset. Sign in with your new password.</p>
        <Link href="/admin/login" className="flex h-12 w-full items-center justify-center rounded-full bg-[#171717] px-5 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-[#8d7041]">
          Return to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <label className="block">
        <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">New password</span>
        <input
          type="password"
          name="new-password"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-12 w-full border border-black/15 bg-transparent px-4 text-[13px] outline-none transition focus:border-[#a88851]"
        />
        <span className="mt-2 block text-[11px] text-black/45">Use at least 12 characters.</span>
      </label>
      <label className="block">
        <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">Confirm new password</span>
        <input
          type="password"
          name="confirm-password"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          required
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className="h-12 w-full border border-black/15 bg-transparent px-4 text-[13px] outline-none transition focus:border-[#a88851]"
        />
      </label>
      {error && <p role="alert" className="text-[12px] leading-5 text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-12 w-full items-center justify-center rounded-full bg-[#171717] px-5 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-[#8d7041] disabled:cursor-wait disabled:opacity-60"
      >
        {isSubmitting ? "Resetting password…" : "Reset password"}
      </button>
    </form>
  );
}
