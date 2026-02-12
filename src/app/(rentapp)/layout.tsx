import { requireAuth } from "@/lib/auth/session";
import { AppSidebar } from "@/components/rentapp/app-sidebar";

export default async function RentAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <div className="min-h-screen flex">
      <AppSidebar user={user} />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
