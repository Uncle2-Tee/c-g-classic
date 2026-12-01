import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import AdminAccountForm from "@/src/components/AdminAccountForm";
import AdminShell from "@/src/components/AdminShell";
import { authOptions } from "@/src/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") redirect("/admin/login");

  return (
    <AdminShell section="Account">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#a88851]">Administrator settings</p>
          <h1 className="mt-2 font-serif text-3xl text-[#201e1a]">Account</h1>
          <p className="mt-2 text-sm text-[#77736b]">Update the email and password used to sign in.</p>
        </div>
        <AdminAccountForm currentEmail={session.user.email ?? ""} />
      </div>
    </AdminShell>
  );
}
