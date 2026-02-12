"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { maintenanceRequests, leases } from "@/lib/db/schema";
import { eq, desc, and } from "drizzle-orm";

export async function getMyMaintenanceRequests() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return db.query.maintenanceRequests.findMany({
    where: eq(maintenanceRequests.tenantId, session.user.id),
    orderBy: [desc(maintenanceRequests.createdAt)],
    with: { unit: { with: { property: true } } },
  });
}

export async function submitMaintenanceRequest(data: {
  unitId: string;
  title: string;
  description: string;
  priority: string;
}) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const [request] = await db
    .insert(maintenanceRequests)
    .values({ ...data, tenantId: session.user.id })
    .returning();

  return request;
}

export async function getActiveLease() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return db.query.leases.findFirst({
    where: and(
      eq(leases.tenantId, session.user.id),
      eq(leases.status, "active")
    ),
  });
}
