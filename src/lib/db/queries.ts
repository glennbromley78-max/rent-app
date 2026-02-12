import { db } from "@/lib/db";
import { eq, desc, asc, and, count, inArray } from "drizzle-orm";
import {
  projects,
  conversations,
  messages,
  artifacts,
  leases,
  payments,
  maintenanceRequests,
  notifications,
  properties,
} from "./schema";

// ============================================================
// Project Queries
// ============================================================

export async function getProjects(userId: string) {
  return db.query.projects.findMany({
    where: eq(projects.userId, userId),
    orderBy: [desc(projects.updatedAt)],
  });
}

export async function getProject(projectId: string) {
  const result = await db.query.projects.findFirst({
    where: eq(projects.id, projectId),
  });
  if (!result) throw new Error("Project not found");
  return result;
}

export async function createProject(userId: string, name: string) {
  const [project] = await db
    .insert(projects)
    .values({ userId, name })
    .returning();
  return project;
}

// ============================================================
// Conversation Queries
// ============================================================

export async function getConversations(projectId: string) {
  return db.query.conversations.findMany({
    where: eq(conversations.projectId, projectId),
    orderBy: [desc(conversations.createdAt)],
  });
}

export async function createConversation(projectId: string, title?: string) {
  const [conversation] = await db
    .insert(conversations)
    .values({ projectId, title: title || "New Conversation" })
    .returning();
  return conversation;
}

// ============================================================
// Message Queries
// ============================================================

export async function getMessages(conversationId: string) {
  return db.query.messages.findMany({
    where: eq(messages.conversationId, conversationId),
    orderBy: [asc(messages.createdAt)],
  });
}

export async function saveMessage(
  conversationId: string,
  role: string,
  content: string,
  parts?: unknown[]
) {
  const [message] = await db
    .insert(messages)
    .values({
      conversationId,
      role,
      content,
      parts: parts || [],
    })
    .returning();
  return message;
}

// ============================================================
// Artifact Queries
// ============================================================

export async function getActiveArtifacts(projectId: string) {
  return db.query.artifacts.findMany({
    where: and(
      eq(artifacts.projectId, projectId),
      eq(artifacts.isActive, true)
    ),
    orderBy: [asc(artifacts.createdAt)],
  });
}

export async function saveArtifact(artifact: {
  projectId: string;
  messageId?: string;
  type: string;
  filePath: string;
  content: string;
  metadata?: Record<string, unknown>;
}) {
  // Deactivate previous versions at this file path
  await db
    .update(artifacts)
    .set({ isActive: false })
    .where(
      and(
        eq(artifacts.projectId, artifact.projectId),
        eq(artifacts.filePath, artifact.filePath)
      )
    );

  // Get the next version number
  const [{ value: versionCount }] = await db
    .select({ value: count() })
    .from(artifacts)
    .where(
      and(
        eq(artifacts.projectId, artifact.projectId),
        eq(artifacts.filePath, artifact.filePath)
      )
    );

  const [newArtifact] = await db
    .insert(artifacts)
    .values({
      projectId: artifact.projectId,
      messageId: artifact.messageId,
      type: artifact.type,
      filePath: artifact.filePath,
      content: artifact.content,
      version: Number(versionCount) + 1,
      metadata: artifact.metadata || {},
    })
    .returning();

  return newArtifact;
}

export async function getArtifact(artifactId: string) {
  const result = await db.query.artifacts.findFirst({
    where: eq(artifacts.id, artifactId),
  });
  if (!result) throw new Error("Artifact not found");
  return result;
}

// ============================================================
// Rent Tracker Queries
// ============================================================

export async function getTenantLeases(tenantId: string) {
  return db.query.leases.findMany({
    where: and(
      eq(leases.tenantId, tenantId),
      eq(leases.status, "active")
    ),
    with: {
      unit: {
        with: {
          property: true,
        },
      },
    },
  });
}

export async function getTenantPayments(tenantId: string, limit = 10) {
  return db.query.payments.findMany({
    where: eq(payments.tenantId, tenantId),
    orderBy: [desc(payments.dueDate)],
    limit,
    with: {
      lease: {
        with: {
          unit: {
            with: {
              property: true,
            },
          },
        },
      },
    },
  });
}

export async function getTenantMaintenanceRequests(tenantId: string) {
  return db.query.maintenanceRequests.findMany({
    where: eq(maintenanceRequests.tenantId, tenantId),
    orderBy: [desc(maintenanceRequests.createdAt)],
    with: {
      unit: {
        with: {
          property: true,
        },
      },
    },
  });
}

export async function getOpenMaintenanceRequests(tenantId: string) {
  return db.query.maintenanceRequests.findMany({
    where: and(
      eq(maintenanceRequests.tenantId, tenantId),
      inArray(maintenanceRequests.status, ["open", "in_progress"])
    ),
  });
}

export async function getUserNotifications(userId: string, limit = 20) {
  return db.query.notifications.findMany({
    where: eq(notifications.userId, userId),
    orderBy: [desc(notifications.createdAt)],
    limit,
  });
}

export async function getUnreadNotificationCount(userId: string) {
  const [{ value }] = await db
    .select({ value: count() })
    .from(notifications)
    .where(
      and(eq(notifications.userId, userId), eq(notifications.isRead, false))
    );
  return Number(value);
}

export async function getLandlordProperties(landlordId: string) {
  return db.query.properties.findMany({
    where: eq(properties.landlordId, landlordId),
    orderBy: [desc(properties.createdAt)],
    with: { units: true },
  });
}
