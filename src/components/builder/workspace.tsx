"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ChatPanel } from "@/components/builder/chat-panel";
import { PreviewPanel } from "@/components/builder/preview-panel";
import { ArtifactSidebar } from "@/components/builder/artifact-sidebar";
import { Building2, PanelLeftClose, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import Link from "next/link";

interface WorkspaceProps {
  projectId: string;
}

export function Workspace({ projectId }: WorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [previewKey, setPreviewKey] = useState(0);

  const refreshPreview = () => setPreviewKey((prev) => prev + 1);

  return (
    <div className="h-screen flex flex-col">
      {/* Top Bar */}
      <header className="h-12 border-b flex items-center justify-between px-4 bg-background shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/builder" className="flex items-center gap-2 font-semibold">
            <Building2 className="h-5 w-5 text-primary" />
            <span className="hidden sm:inline">RentTracker</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Artifact Sidebar */}
        {sidebarOpen && (
          <ArtifactSidebar
            projectId={projectId}
            onClose={() => setSidebarOpen(false)}
          />
        )}

        {/* Chat + Preview Split */}
        <ResizablePanelGroup orientation="horizontal" className="flex-1">
          <ResizablePanel defaultSize={45} minSize={30}>
            <ChatPanel
              projectId={projectId}
              onArtifactGenerated={refreshPreview}
            />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={55} minSize={30}>
            <PreviewPanel projectId={projectId} refreshKey={previewKey} />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
