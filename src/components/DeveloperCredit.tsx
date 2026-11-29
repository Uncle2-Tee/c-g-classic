export default function DeveloperCredit() {
  const name = process.env.NEXT_PUBLIC_DEVELOPER_NAME?.trim();
  const email = process.env.NEXT_PUBLIC_DEVELOPER_EMAIL?.trim();

  if (!name || !email) return null;

  return (
    <p className="text-[10px] normal-case tracking-normal text-white/40 sm:text-right">
      Website by {name}. Need a site like this?{" "}
      <a href={`mailto:${email}`} className="underline decoration-white/30 underline-offset-4 transition hover:text-white">
        Email me
      </a>
    </p>
  );
}
