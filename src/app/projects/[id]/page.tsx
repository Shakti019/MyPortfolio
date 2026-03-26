import { notFound } from "next/navigation";
import Link from "next/link";
import { getProjectById } from "@/app/actions/projects";
import { ProjectRepositoryView } from "@/components/ProjectRepositoryView";
import { buttonVariants } from "@/components/ui/button-variants";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectById(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="container mx-auto py-4 px-4 md:px-6 max-w-[1600px] h-[calc(100vh-80px)] flex flex-col animate-in fade-in duration-500">
       <div className="mb-4 flex items-center gap-4 shrink-0">
          <Link 
            href="/" 
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }), 
              "gap-2 pl-0 hover:pl-2 transition-all text-muted-foreground hover:text-foreground"
            )}
          >
              <ArrowLeft className="h-4 w-4" /> Back to Projects
          </Link>
          <div className="h-4 w-px bg-border" />
          <h1 className="text-sm font-semibold text-foreground truncate max-w-[300px] flex items-center gap-2">
            {project.title} <span className="text-muted-foreground font-normal">/ Repository</span>
          </h1>
       </div>

       <div className="flex-1 overflow-hidden shadow-sm rounded-lg border bg-background">
          <ProjectRepositoryView project={project} />
       </div>
    </div>
  );
}
