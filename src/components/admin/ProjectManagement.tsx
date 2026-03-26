"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { GitHubImportModal } from "./GitHubImporter";
import { ProjectForm } from "./ProjectForm";
import { ProjectsTableAdmin } from "./ProjectsTableAdmin";
import { deleteProject, toggleProjectVisibility, syncProjectData } from "@/app/actions/projects";

interface ProjectManagementProps {
  initialProjects: any[];
}

export function ProjectManagement({ initialProjects }: ProjectManagementProps) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [syncingId, setSyncingId] = useState<string | null>(null);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  // Handlers
  const handleSync = async (id: string, githubUrl?: string) => {
    if (!githubUrl) return;
    setSyncingId(id);
    try {
        const result = await syncProjectData(id);
        if (result.error) {
            alert(result.error);
        } else {
            router.refresh();
        }
    } catch (error) {
        console.error("Sync error:", error);
        alert("Failed to sync project");
    } finally {
        setSyncingId(null);
    }
  };

  const openNewProject = () => {
    setEditingProject(null);
    setIsFormOpen(true);
  };
  
  const openEditProject = (project: any) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const handleImport = (repo: any) => {
    setEditingProject({
      title: repo.title,
      description: repo.description,
      githubUrl: repo.githubUrl,
      liveUrl: repo.liveUrl,
      tags: repo.tags,
      startDate: repo.createdAt,
      readme: repo.readme,
      fileStructure: repo.fileStructure,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
        await deleteProject(id);
        setProjects(prev => prev.filter(p => p._id !== id));
        router.refresh();
    } catch (e) {
        console.error("Failed to delete", e);
        alert("Failed to delete project");
    }
  };

  const handleToggleVisibility = async (id: string, current: boolean) => {
    // Optimistic update
    const previousProjects = [...projects];
    setProjects(prev => prev.map(p => p._id === id ? { ...p, isVisible: !current } : p));
    
    try {
      await toggleProjectVisibility(id, !current);
      router.refresh();
    } catch (e) {
      // Revert if failed
      setProjects(previousProjects);
      console.error("Failed to toggle visibility", e);
      alert("Failed to toggle visibility");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
        <h2 className="text-xl font-semibold tracking-tight">Project Management</h2>
        <div className="flex gap-2">
            <GitHubImportModal onImport={handleImport} />
            <Button onClick={openNewProject} className="gap-2">
            <Plus className="h-4 w-4" /> Add Project
            </Button>
        </div>
      </div>

      {/* Projects Table */}
      <ProjectsTableAdmin 
        projects={projects}
        onEdit={openEditProject}
        onDelete={handleDelete}
        onSync={handleSync}
        onToggle={handleToggleVisibility}
        syncingId={syncingId}
      />

      {/* Form Dialog */}
      {isFormOpen && (
        <ProjectForm 
            initialData={editingProject} 
            open={isFormOpen} 
            onOpenChange={setIsFormOpen}
            onSuccess={() => {
                setIsFormOpen(false);
                router.refresh();
            }}
        />
      )}
    </div>
  );
}
