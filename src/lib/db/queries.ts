import { createClient } from "@/lib/supabase/server";

// ============================================================
// Project Queries
// ============================================================

export async function getProjects(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getProject(projectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .single();

  if (error) throw error;
  return data;
}

export async function createProject(userId: string, name: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({ user_id: userId, name })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// Conversation Queries
// ============================================================

export async function getConversations(projectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createConversation(projectId: string, title?: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .insert({ project_id: projectId, title: title || "New Conversation" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// Message Queries
// ============================================================

export async function getMessages(conversationId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}

export async function saveMessage(
  conversationId: string,
  role: string,
  content: string,
  parts?: unknown[]
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      role,
      content,
      parts: parts || [],
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// Artifact Queries
// ============================================================

export async function getActiveArtifacts(projectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artifacts")
    .select("*")
    .eq("project_id", projectId)
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}

export async function saveArtifact(artifact: {
  projectId: string;
  messageId?: string;
  type: string;
  filePath: string;
  content: string;
  metadata?: Record<string, unknown>;
}) {
  const supabase = await createClient();

  // Deactivate previous versions at this file path
  await supabase
    .from("artifacts")
    .update({ is_active: false })
    .eq("project_id", artifact.projectId)
    .eq("file_path", artifact.filePath);

  // Get the next version number
  const { count } = await supabase
    .from("artifacts")
    .select("*", { count: "exact", head: true })
    .eq("project_id", artifact.projectId)
    .eq("file_path", artifact.filePath);

  const { data, error } = await supabase
    .from("artifacts")
    .insert({
      project_id: artifact.projectId,
      message_id: artifact.messageId,
      type: artifact.type,
      file_path: artifact.filePath,
      content: artifact.content,
      version: (count || 0) + 1,
      metadata: artifact.metadata || {},
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getArtifact(artifactId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("artifacts")
    .select("*")
    .eq("id", artifactId)
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// Rent Tracker Queries
// ============================================================

export async function getTenantLeases(tenantId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leases")
    .select("*, units(*, properties(*))")
    .eq("tenant_id", tenantId)
    .eq("status", "active");

  if (error) throw error;
  return data;
}

export async function getTenantPayments(tenantId: string, limit = 10) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("*, leases(units(unit_number, properties(name)))")
    .eq("tenant_id", tenantId)
    .order("due_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getTenantMaintenanceRequests(tenantId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("maintenance_requests")
    .select("*, units(unit_number, properties(name))")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getUserNotifications(userId: string, limit = 20) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getLandlordProperties(landlordId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("properties")
    .select("*, units(*)")
    .eq("landlord_id", landlordId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}
