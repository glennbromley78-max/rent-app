import { tool } from "ai";
import { z } from "zod";

export const createApiRouteTool = tool({
  description:
    "Create a new API route handler for the rent tracker app. Use this for backend endpoints that handle data operations like CRUD for payments, maintenance requests, etc.",
  inputSchema: z.object({
    name: z
      .string()
      .describe(
        'The API route name, e.g., "Create Payment", "Submit Maintenance Request"'
      ),
    route: z
      .string()
      .describe('The API route path, e.g., "/api/payments", "/api/maintenance"'),
    filePath: z
      .string()
      .describe(
        'File path relative to app/, e.g., "api/payments/route.ts"'
      ),
    description: z
      .string()
      .describe("Brief description of what this API route does"),
    code: z
      .string()
      .describe(
        "The complete TypeScript API route handler code including all imports"
      ),
  }),
  execute: async ({ name, route, filePath, description, code }) => {
    return {
      type: "api-route" as const,
      name,
      route,
      filePath: `app/${filePath}`,
      description,
      code,
      message: `Created API route "${name}" at ${route}`,
    };
  },
});
