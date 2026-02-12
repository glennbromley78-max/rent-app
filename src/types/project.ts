export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  status: "draft" | "building" | "preview" | "deployed";
  config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  project_id: string;
  title: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  parts: unknown[];
  attachments: unknown[];
  created_at: string;
}

export interface Artifact {
  id: string;
  project_id: string;
  message_id: string | null;
  type: "component" | "page" | "api-route" | "schema" | "style" | "config";
  file_path: string;
  content: string;
  version: number;
  is_active: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}
