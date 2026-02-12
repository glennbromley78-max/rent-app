"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  RefreshCw,
  ExternalLink,
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PreviewPanelProps {
  projectId: string;
  refreshKey: number;
}

type DeviceSize = "desktop" | "tablet" | "mobile";

const deviceSizes: Record<DeviceSize, string> = {
  desktop: "w-full",
  tablet: "max-w-[768px]",
  mobile: "max-w-[375px]",
};

export function PreviewPanel({ projectId, refreshKey }: PreviewPanelProps) {
  const [previewPath, setPreviewPath] = useState("/dashboard");
  const [device, setDevice] = useState<DeviceSize>("desktop");
  const [key, setKey] = useState(0);

  const previewUrl = `/preview/${projectId}${previewPath}`;

  const refresh = () => setKey((prev) => prev + 1);

  return (
    <div className="flex flex-col h-full bg-muted/30">
      {/* Preview Toolbar */}
      <div className="h-12 border-b flex items-center gap-2 px-3 bg-background shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={refresh}
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>

        <div className="flex-1 flex items-center">
          <Input
            value={previewPath}
            onChange={(e) => setPreviewPath(e.target.value)}
            className="h-8 text-xs font-mono"
            placeholder="/dashboard"
          />
        </div>

        <div className="flex items-center gap-1 border-l pl-2 ml-2">
          <Button
            variant={device === "desktop" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setDevice("desktop")}
          >
            <Monitor className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={device === "tablet" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setDevice("tablet")}
          >
            <Tablet className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={device === "mobile" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setDevice("mobile")}
          >
            <Smartphone className="h-3.5 w-3.5" />
          </Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => window.open(previewUrl, "_blank")}
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Preview iframe */}
      <div className="flex-1 flex items-start justify-center p-4 overflow-auto">
        <div
          className={cn(
            "bg-white rounded-lg shadow-sm border overflow-hidden transition-all duration-300 h-full",
            deviceSizes[device]
          )}
          style={{ width: device === "desktop" ? "100%" : undefined }}
        >
          <iframe
            key={`${key}-${refreshKey}`}
            src={previewUrl}
            className="w-full h-full border-0"
            title="App Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
}
