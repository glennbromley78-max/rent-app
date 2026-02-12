"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
  FileCode2,
  Layout,
  Server,
  Database,
  Palette,
  Settings,
  X,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ArtifactSidebarProps {
  projectId: string;
  onClose: () => void;
}

interface Artifact {
  id: string;
  type: string;
  file_path: string;
  version: number;
  is_active: boolean;
  created_at: string;
}

const typeIcons: Record<string, React.ReactNode> = {
  component: <FileCode2 className="h-4 w-4" />,
  page: <Layout className="h-4 w-4" />,
  "api-route": <Server className="h-4 w-4" />,
  schema: <Database className="h-4 w-4" />,
  style: <Palette className="h-4 w-4" />,
  config: <Settings className="h-4 w-4" />,
};

export function ArtifactSidebar({ projectId, onClose }: ArtifactSidebarProps) {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function loadArtifacts() {
      const { data } = await supabase
        .from("artifacts")
        .select("id, type, file_path, version, is_active, created_at")
        .eq("project_id", projectId)
        .eq("is_active", true)
        .order("file_path", { ascending: true });

      setArtifacts(data || []);
    }
    loadArtifacts();

    // Subscribe to real-time changes
    const channel = supabase
      .channel(`artifacts-sidebar-${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "artifacts",
          filter: `project_id=eq.${projectId}`,
        },
        () => {
          loadArtifacts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, supabase]);

  // Group artifacts by type
  const grouped = artifacts.reduce(
    (acc, artifact) => {
      const type = artifact.type;
      if (!acc[type]) acc[type] = [];
      acc[type].push(artifact);
      return acc;
    },
    {} as Record<string, Artifact[]>
  );

  return (
    <div className="w-60 border-r bg-background flex flex-col shrink-0">
      <div className="h-12 border-b flex items-center justify-between px-4">
        <span className="text-sm font-medium">Files</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={onClose}
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {artifacts.length === 0 ? (
            <p className="text-xs text-muted-foreground px-2 py-4 text-center">
              No files generated yet. Start chatting with the AI to create
              components.
            </p>
          ) : (
            Object.entries(grouped).map(([type, items]) => (
              <div key={type}>
                <div className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {typeIcons[type] || <FileCode2 className="h-3.5 w-3.5" />}
                  {type}s ({items.length})
                </div>
                {items.map((artifact) => (
                  <button
                    key={artifact.id}
                    onClick={() => setSelectedId(artifact.id)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-1.5 text-xs rounded-md hover:bg-muted/50 transition-colors text-left",
                      selectedId === artifact.id && "bg-muted"
                    )}
                  >
                    <ChevronRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <span className="truncate font-mono">
                      {artifact.file_path.split("/").pop()}
                    </span>
                    <span className="text-muted-foreground ml-auto shrink-0">
                      v{artifact.version}
                    </span>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
