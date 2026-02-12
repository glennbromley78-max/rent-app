"use client";

import { useParams } from "next/navigation";
import { Workspace } from "@/components/builder/workspace";

export default function ProjectPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  return <Workspace projectId={projectId} />;
}
