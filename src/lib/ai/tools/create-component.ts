import { tool } from "ai";
import { z } from "zod";

export const createComponentTool = tool({
  description:
    "Create a new React component for the rent tracker app. Use this to generate UI components like cards, forms, tables, charts, etc. The component code should be a complete, working TypeScript React component.",
  inputSchema: z.object({
    name: z
      .string()
      .describe(
        'PascalCase component name, e.g., "RentStatusCard", "PaymentHistoryTable"'
      ),
    filePath: z
      .string()
      .describe(
        'File path relative to components/, e.g., "rentapp/rent-status-card.tsx"'
      ),
    description: z
      .string()
      .describe("Brief description of what this component does"),
    code: z
      .string()
      .describe(
        "The complete TypeScript React component code including all imports"
      ),
  }),
  execute: async ({ name, filePath, description, code }) => {
    return {
      type: "component" as const,
      name,
      filePath: `components/${filePath}`,
      description,
      code,
      message: `Created component "${name}" at components/${filePath}`,
    };
  },
});
