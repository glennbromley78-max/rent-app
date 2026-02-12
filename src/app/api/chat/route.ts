import { streamText } from "ai";
import { getModel } from "@/lib/ai/provider";
import { builderTools } from "@/lib/ai/tools";
import { BUILDER_SYSTEM_PROMPT } from "@/lib/ai/system-prompts";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages, projectId } = await req.json();

  // Verify user is authenticated
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Verify user owns this project
  if (projectId) {
    const { data: project } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single();

    if (!project) {
      return new Response("Project not found", { status: 404 });
    }
  }

  const result = streamText({
    model: getModel(),
    system: BUILDER_SYSTEM_PROMPT,
    messages,
    tools: builderTools,
    maxSteps: 5,
    onFinish: async ({ response }) => {
      // Save generated artifacts to the database
      for (const message of response.messages) {
        if (message.role === "tool") {
          for (const part of message.content) {
            if (part.type === "tool-result" && typeof part.result === "object") {
              const result = part.result as Record<string, unknown>;
              if (result.code && result.filePath && projectId) {
                await supabase.from("artifacts").insert({
                  project_id: projectId,
                  type: (result.type as string) || "component",
                  file_path: result.filePath as string,
                  content: result.code as string,
                  metadata: {
                    name: result.name,
                    description: result.description,
                    route: result.route,
                  },
                });
              }
            }
          }
        }
      }
    },
  });

  return result.toDataStreamResponse();
}
