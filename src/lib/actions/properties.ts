"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { properties } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function getMyProperties() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  return db.query.properties.findMany({
    where: eq(properties.landlordId, session.user.id),
    orderBy: [desc(properties.createdAt)],
    with: { units: true },
  });
}

export async function createProperty(data: {
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  zipCode: string;
  propertyType: string;
}) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");

  const [property] = await db
    .insert(properties)
    .values({ ...data, landlordId: session.user.id })
    .returning();

  return property;
}
