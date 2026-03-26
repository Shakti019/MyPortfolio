import { notFound } from "next/navigation";
import Link from "next/link";
import { getProjectById } from "@/app/actions/projects";
import { ProjectRepositoryView } from "@/components/ProjectRepositoryView";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin - Project Details",
  description: "View project repository details",
};

interface AdminProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminProjectPage({ params }: AdminProjectPageProps) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="fixed inset-0 z-[100] bg-white dark:bg-zinc-950 flex flex-col p-6 animate-in fade-in zoom-in-95 duration-200">
       <div className="flex items-center justify-between shrink-0 mb-4">
         <div className="flex items-center gap-2">
            <Link href="/admin/projects" passHref>
                <Button variant="ghost" size="sm" className="gap-1 pl-0 hover:pl-2 transition-all text-muted-foreground hover:text-foreground">
                <ArrowLeft className="h-4 w-4" /> Back
                </Button>
            </Link>
            <div className="h-4 w-px bg-border mx-2" />
            <h1 className="text-xl font-bold tracking-tight truncate max-w-[400px]">
                {project.title}
            </h1>
            <span className="text-muted-foreground text-sm font-normal">/ Repository</span>
         </div>
         
         {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="sm" className="gap-2">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open on GitHub
                </Button>
            </a>
         )}
       </div>

       <div className="flex-1 overflow-hidden border rounded-lg bg-background shadow-sm">
          <ProjectRepositoryView project={project} />
       </div>
    </div>
  );
}
