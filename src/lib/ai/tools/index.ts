import { createComponentTool } from "./create-component";
import { updateComponentTool } from "./update-component";
import { createPageTool } from "./create-page";
import { createApiRouteTool } from "./create-api-route";
import { addFeatureTool } from "./add-feature";

export const builderTools = {
  createComponent: createComponentTool,
  updateComponent: updateComponentTool,
  createPage: createPageTool,
  createApiRoute: createApiRouteTool,
  addFeature: addFeatureTool,
};
