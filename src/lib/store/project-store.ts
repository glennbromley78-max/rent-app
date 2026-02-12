import { create } from "zustand";

interface ProjectState {
  currentProjectId: string | null;
  currentConversationId: string | null;
  previewPath: string;
  sidebarOpen: boolean;
  setCurrentProject: (id: string) => void;
  setCurrentConversation: (id: string) => void;
  setPreviewPath: (path: string) => void;
  toggleSidebar: () => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  currentProjectId: null,
  currentConversationId: null,
  previewPath: "/dashboard",
  sidebarOpen: true,
  setCurrentProject: (id) => set({ currentProjectId: id }),
  setCurrentConversation: (id) => set({ currentConversationId: id }),
  setPreviewPath: (path) => set({ previewPath: path }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));
