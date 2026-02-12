import { tool } from "ai";
import { z } from "zod";

export const createPageTool = tool({
  description:
    "Create a new page for the rent tracker app. Pages are full routes in the Next.js App Router. Use this for dashboard, payments, lease, maintenance, landlord pages, etc.",
  inputSchema: z.object({
    name: z
      .string()
      .describe('The page name, e.g., "Tenant Dashboard", "Payment History"'),
    route: z
      .string()
      .describe(
        'The route path, e.g., "/dashboard", "/payments", "/landlord/properties"'
      ),
    filePath: z
      .string()
      .describe(
        'File path relative to app/, e.g., "(rentapp)/dashboard/page.tsx"'
      ),
    description: z
      .string()
      .describe("Brief description of what this page displays"),
    code: z
      .string()
      .describe(
        "The complete TypeScript page component code including all imports"
      ),
  }),
  execute: async ({ name, route, filePath, description, code }) => {
    return {
      type: "page" as const,
      name,
      route,
      filePath: `app/${filePath}`,
      description,
      code,
      message: `Created page "${name}" at route ${route}`,
    };
  },
});
