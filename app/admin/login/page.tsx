"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        callbackUrl: "/admin",
        redirect: false,
      });

      if (!result || result.error) {
        setError("Those sign-in details didn’t match an admin account.");
        setIsSubmitting(false);
        return;
      }

      window.location.assign("/admin");
    } catch {
      setError("Sign in is temporarily unavailable. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-5 py-12 text-[#171717]">
      <div className="w-full max-w-[440px]">
        <Link href="/" className="mb-10 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.17em] text-black/50 transition hover:text-[#927447]">
          <ArrowLeft size={13} /> Back to C&G Classic
        </Link>
        <section className="border border-black/10 bg-[#fbfaf7] p-7 sm:p-10">
          <div className="mb-8 flex h-11 w-11 items-center justify-center border border-[#a88851] text-[#8d7041]">
            <LockKeyhole size={18} strokeWidth={1.5} />
          </div>
          <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">C&G Classic · Administration</p>
          <h1 className="mt-3 font-serif text-4xl font-normal tracking-[-0.035em]">Welcome back.</h1>
          <p className="mt-3 text-[12px] leading-6 text-black/55">Sign in to manage your catalogue and business settings.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">Email address</span>
              <input
                type="email"
                name="email"
                autoComplete="username"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-12 w-full border border-black/15 bg-transparent px-4 text-[13px] outline-none transition focus:border-[#a88851]"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-[9px] uppercase tracking-[0.16em] text-black/55">Password</span>
              <div className="relative">
                <input
                  type={isPasswordVisible ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your admin password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full border border-black/15 bg-transparent px-4 pr-12 text-[13px] outline-none transition focus:border-[#a88851]"
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible((visible) => !visible)}
                  aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  aria-pressed={isPasswordVisible}
                  className="absolute inset-y-0 right-0 flex items-center rounded-full px-4 text-black/45 transition hover:text-[#927447] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#a88851]"
                >
                  {isPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error && <p role="alert" className="text-[12px] leading-5 text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-full items-center justify-center rounded-full bg-[#171717] px-5 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition hover:bg-[#8d7041] disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? "Signing in…" : "Sign in securely"}
            </button>
          </form>
          <div className="mt-5 text-center">
            <Link href="/admin/forgot-password" className="text-[10px] text-[#927447] underline-offset-4 hover:underline">
              Forgot your password?
            </Link>
          </div>
          <p className="mt-6 text-center text-[10px] leading-5 text-black/40">Administrator access only</p>
        </section>
      </div>
    </main>
  );
}
