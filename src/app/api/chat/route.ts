import { streamText, stepCountIs } from "ai";
import { getModel } from "@/lib/ai/provider";
import { builderTools } from "@/lib/ai/tools";
import { BUILDER_SYSTEM_PROMPT } from "@/lib/ai/system-prompts";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { projects } from "@/lib/db/schema";
import { saveArtifact } from "@/lib/db/queries";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages, projectId } = await req.json();

  // Verify user is authenticated
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Verify user owns this project
  if (projectId) {
    const project = await db.query.projects.findFirst({
      where: and(
        eq(projects.id, projectId),
        eq(projects.userId, user.id)
      ),
    });

    if (!project) {
      return new Response("Project not found", { status: 404 });
    }
  }

  const result = streamText({
    model: getModel(),
    system: BUILDER_SYSTEM_PROMPT,
    messages,
    tools: builderTools,
    stopWhen: stepCountIs(5),
    onFinish: async ({ response }) => {
      // Save generated artifacts to the database
      for (const message of response.messages) {
        if (message.role === "tool") {
          for (const part of message.content) {
            if (part.type === "tool-result") {
              const partData = part as unknown as { result: Record<string, unknown> };
              const toolResult = partData.result;
              if (
                toolResult &&
                typeof toolResult === "object" &&
                toolResult.code &&
                toolResult.filePath &&
                projectId
              ) {
                await saveArtifact({
                  projectId: projectId,
                  type: (toolResult.type as string) || "component",
                  filePath: toolResult.filePath as string,
                  content: toolResult.code as string,
                  metadata: {
                    name: toolResult.name,
                    description: toolResult.description,
                    route: toolResult.route,
                  },
                });
              }
            }
          }
        }
      }
    },
  });

  return result.toTextStreamResponse();
}
