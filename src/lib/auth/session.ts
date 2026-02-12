import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { projects } from "@/lib/db/schema";

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function assertProjectOwnership(projectId: string) {
  const user = await requireAuth();
  const project = await db.query.projects.findFirst({
    where: and(
      eq(projects.id, projectId),
      eq(projects.userId, user.id)
    ),
  });
  if (!project) throw new Error("Forbidden");
  return { user, project };
}
