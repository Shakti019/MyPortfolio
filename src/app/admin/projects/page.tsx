import { getProjects } from "@/app/actions/projects";
import { ProjectManagement } from "@/components/admin/ProjectManagement";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin - Projects",
  description: "Manage portfolio projects",
};

export default async function ProjectsPage() {
  // Fetch all projects (including hidden ones, isAdmin=true)
  const projects = await getProjects(true);

  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            Manage your portfolio projects, sync with GitHub, and control visibility.
          </p>
        </div>
        
        <ProjectManagement initialProjects={projects} />
      </div>
    </div>
  );
}
