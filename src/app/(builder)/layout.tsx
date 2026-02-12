import { requireAuth } from "@/lib/auth/session";

export default async function BuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return <div className="h-screen flex flex-col">{children}</div>;
}
