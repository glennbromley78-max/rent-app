import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

interface PreviewPageProps {
  params: Promise<{
    projectId: string;
    slug: string[];
  }>;
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { projectId, slug } = await params;
  const route = "/" + (slug?.join("/") || "dashboard");

  const supabase = await createClient();

  // Load all active artifacts for this project
  const { data: artifacts } = await supabase
    .from("artifacts")
    .select("*")
    .eq("project_id", projectId)
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (!artifacts || artifacts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center space-y-4 p-8">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <svg
              className="w-8 h-8 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-slate-900">
            Start Building
          </h2>
          <p className="text-slate-500 max-w-sm">
            Chat with the AI assistant to create your first components and
            pages. They&apos;ll appear here in the preview.
          </p>
        </div>
      </div>
    );
  }

  // Find page artifact matching this route
  const pageArtifact = artifacts.find(
    (a) =>
      a.type === "page" &&
      a.metadata &&
      (a.metadata as Record<string, unknown>).route === route
  );

  // Find all component artifacts
  const componentArtifacts = artifacts.filter((a) => a.type === "component");

  return (
    <div className="min-h-screen bg-white">
      {/* Preview Header */}
      <div className="bg-slate-50 border-b px-4 py-2 text-xs text-slate-500 flex items-center justify-between">
        <span>Preview: {route}</span>
        <span>
          {artifacts.length} artifact{artifacts.length !== 1 ? "s" : ""}{" "}
          generated
        </span>
      </div>

      {/* Render page content or show artifact list */}
      <div className="p-6">
        {pageArtifact ? (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 text-sm">
                Page: {(pageArtifact.metadata as Record<string, unknown>)?.name as string || route}
              </h3>
              <p className="text-blue-700 text-xs mt-1">
                {(pageArtifact.metadata as Record<string, unknown>)?.description as string ||
                  "Generated page"}
              </p>
            </div>
            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
              <pre className="text-green-400 text-xs font-mono whitespace-pre-wrap">
                {pageArtifact.content}
              </pre>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">
              Generated Artifacts ({artifacts.length})
            </h2>
            <div className="grid gap-3">
              {artifacts.map((artifact) => (
                <div
                  key={artifact.id}
                  className="border rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-medium uppercase text-primary bg-primary/10 px-2 py-0.5 rounded">
                        {artifact.type}
                      </span>
                      <span className="text-sm font-mono text-slate-600 ml-2">
                        {artifact.file_path}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      v{artifact.version}
                    </span>
                  </div>
                  {(artifact.metadata as Record<string, unknown>)?.description && (
                    <p className="text-sm text-slate-500">
                      {(artifact.metadata as Record<string, unknown>).description as string}
                    </p>
                  )}
                  <details className="text-xs">
                    <summary className="cursor-pointer text-slate-400 hover:text-slate-600">
                      View Code
                    </summary>
                    <div className="mt-2 bg-slate-900 rounded p-3 overflow-x-auto">
                      <pre className="text-green-400 font-mono whitespace-pre-wrap">
                        {artifact.content}
                      </pre>
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Component list */}
        {componentArtifacts.length > 0 && pageArtifact && (
          <div className="mt-8 space-y-4">
            <h3 className="text-sm font-semibold text-slate-600">
              Components ({componentArtifacts.length})
            </h3>
            <div className="grid gap-2">
              {componentArtifacts.map((artifact) => (
                <details key={artifact.id} className="border rounded-lg">
                  <summary className="px-4 py-2 cursor-pointer text-sm flex items-center gap-2 hover:bg-slate-50">
                    <span className="text-xs font-medium uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      component
                    </span>
                    <span className="font-mono text-slate-600">
                      {artifact.file_path}
                    </span>
                  </summary>
                  <div className="px-4 pb-4">
                    <div className="bg-slate-900 rounded p-3 overflow-x-auto">
                      <pre className="text-green-400 font-mono text-xs whitespace-pre-wrap">
                        {artifact.content}
                      </pre>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
