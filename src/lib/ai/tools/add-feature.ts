import { tool } from "ai";
import { z } from "zod";

export const addFeatureTool = tool({
  description:
    "Add a complete feature to the rent tracker app. Use this for high-level features that involve multiple components, pages, or API routes. This creates a feature specification that you should then implement with the other tools.",
  inputSchema: z.object({
    name: z
      .string()
      .describe(
        'Feature name, e.g., "Payment Tracking", "Maintenance System"'
      ),
    description: z
      .string()
      .describe("Detailed description of what this feature does"),
    components: z
      .array(z.string())
      .describe("List of components that need to be created for this feature"),
    pages: z
      .array(z.string())
      .describe("List of pages that need to be created for this feature"),
    apiRoutes: z
      .array(z.string())
      .optional()
      .describe("List of API routes needed for this feature"),
  }),
  execute: async ({ name, description, components, pages, apiRoutes }) => {
    return {
      type: "feature" as const,
      name,
      description,
      components,
      pages,
      apiRoutes: apiRoutes || [],
      message: `Feature "${name}" plan created with ${components.length} components, ${pages.length} pages, and ${apiRoutes?.length || 0} API routes`,
    };
  },
});
