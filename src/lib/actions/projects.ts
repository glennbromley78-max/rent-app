"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { projects, conversations } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function getMyProjects() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return db.query.projects.findMany({
    where: eq(projects.userId, session.user.id),
    orderBy: [desc(projects.updatedAt)],
  });
}

export async function createMyProject(name: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const [project] = await db
    .insert(projects)
    .values({ userId: session.user.id, name })
    .returning();

  await db
    .insert(conversations)
    .values({ projectId: project.id, title: "Getting Started" });

  return project;
}
