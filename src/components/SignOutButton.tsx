"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className="text-left text-[9px] uppercase tracking-[0.16em] text-white/60 transition hover:text-white"
    >
      Sign out
    </button>
  );
}
