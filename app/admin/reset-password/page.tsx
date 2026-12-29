import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import PasswordResetForm from "@/src/components/PasswordResetForm";

export const metadata = {
  title: "Choose a new admin password | C&G Classic",
  robots: { index: false, follow: false },
};

export default function AdminResetPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string | string[] };
}) {
  const token = typeof searchParams.token === "string" ? searchParams.token : "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f3ee] px-5 py-12 text-[#171717]">
      <div className="w-full max-w-[440px]">
        <Link href="/admin/login" className="mb-10 inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.17em] text-black/50 transition hover:text-[#927447]">
          <ArrowLeft size={13} /> Back to sign in
        </Link>
        <section className="border border-black/10 bg-[#fbfaf7] p-7 sm:p-10">
          <div className="mb-8 flex h-11 w-11 items-center justify-center border border-[#a88851] text-[#8d7041]">
            <LockKeyhole size={18} strokeWidth={1.5} />
          </div>
          <p className="text-[9px] uppercase tracking-[0.22em] text-[#927447]">C&G Classic · Administration</p>
          <h1 className="mt-3 font-serif text-4xl font-normal tracking-[-0.035em]">Choose a new password.</h1>
          <p className="mt-3 text-[12px] leading-6 text-black/55">Choose a new password with at least 12 characters.</p>
          <PasswordResetForm token={token} />
        </section>
      </div>
    </main>
  );
}
