"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Edit, Trash2, Code, Eye, RefreshCw, ExternalLink } from "lucide-react";
import Link from "next/link";
import { toggleProjectVisibility } from "@/app/actions/projects";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProjectsTableAdminProps {
  projects: any[];
  onEdit: (project: any) => void;
  onDelete: (id: string) => void;
  onSync: (id: string, githubUrl?: string) => void;
  onToggle: (id: string, currentStatus: boolean) => Promise<void>;
  syncingId: string | null;
}

export function ProjectsTableAdmin({ 
  projects, 
  onEdit, 
  onDelete, 
  onSync,
  onToggle,
  syncingId 
}: ProjectsTableAdminProps) {
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const handleToggleClick = async (id: string, currentStatus: boolean) => {
    setTogglingId(id);
    try {
      await onToggle(id, currentStatus);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="border rounded-md overflow-hidden bg-background">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project Title</TableHead>
            <TableHead>Technologies</TableHead>
            <TableHead>Visibility</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No projects found.
              </TableCell>
            </TableRow>
          ) : (
            projects.map((project) => (
              <TableRow key={project._id} className="hover:bg-muted/50">
                <TableCell className="font-medium align-top py-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-base font-semibold">{project.title}</span>
                    <span className="text-xs text-muted-foreground truncate max-w-[200px]" title={project.description}>
                      {project.description}
                    </span>
                    {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 hover:underline flex items-center gap-1 mt-1">
                            <ExternalLink className="h-3 w-3" /> GitHub Repo
                        </a>
                    )}
                  </div>
                </TableCell>
                <TableCell className="align-top py-3">
                  <div className="flex flex-wrap gap-1">
                    {project.tags?.slice(0, 3).map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 h-5 font-normal">
                        {tag}
                      </Badge>
                    ))}
                    {project.tags?.length > 3 && (
                      <Badge variant="outline" className="text-[10px] px-1.5 h-5 font-normal">
                        +{project.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="align-top py-3">
                  <div className="flex items-center gap-2">
                    <Switch 
                      checked={project.isVisible} 
                      onCheckedChange={() => handleToggleClick(project._id, project.isVisible)}
                      disabled={togglingId === project._id}
                    />
                    <span className="text-xs text-muted-foreground w-12">
                      {togglingId === project._id ? "..." : (project.isVisible ? "Public" : "Private")}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right align-top py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-blue-500"
                        onClick={() => onSync(project._id, project.githubUrl)}
                        disabled={!project.githubUrl || syncingId === project._id}
                        title="Sync with GitHub"
                    >
                        <RefreshCw className={cn("h-4 w-4", syncingId === project._id && "animate-spin")} />
                    </Button>

                    <Link href={`/admin/projects/${project._id}`} passHref>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" title="View Code">
                            <Code className="h-4 w-4" />
                        </Button>
                    </Link>

                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-orange-500" 
                      onClick={() => onEdit(project)}
                      title="Edit Details"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-50" 
                      onClick={() => onDelete(project._id)}
                      title="Delete Project"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
