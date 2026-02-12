import { tool } from "ai";
import { z } from "zod";

export const updateComponentTool = tool({
  description:
    "Update an existing React component. Use this to modify components that have already been created. Provide the complete updated code.",
  inputSchema: z.object({
    filePath: z
      .string()
      .describe("The file path of the component to update"),
    description: z
      .string()
      .describe("What changes were made to the component"),
    code: z
      .string()
      .describe("The complete updated TypeScript React component code"),
  }),
  execute: async ({ filePath, description, code }) => {
    return {
      type: "component" as const,
      filePath,
      description,
      code,
      message: `Updated component at ${filePath}: ${description}`,
    };
  },
});
