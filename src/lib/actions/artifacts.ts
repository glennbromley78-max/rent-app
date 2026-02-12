"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artifacts } from "@/lib/db/schema";
import { eq, and, asc } from "drizzle-orm";

export async function getProjectArtifacts(projectId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return db.query.artifacts.findMany({
    where: and(
      eq(artifacts.projectId, projectId),
      eq(artifacts.isActive, true)
    ),
    orderBy: [asc(artifacts.filePath)],
  });
}
