"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Github, Globe, ExternalLink, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Project {
  _id: string;
  title: string;
  description: string;
  tags: string[];
  githubUrl?: string;
  liveUrl?: string;
}

interface ProjectsTableProps {
  projects: Project[];
}

export function ProjectsTable({ projects }: ProjectsTableProps) {
  return (
    <div className="rounded-md border bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[200px] font-semibold">Project Name</TableHead>
            <TableHead className="min-w-[300px] font-semibold">Description</TableHead>
            <TableHead className="w-[250px] font-semibold">Technologies</TableHead>
            <TableHead className="w-[120px] font-semibold text-center">Links</TableHead>
            <TableHead className="w-[120px] text-right font-semibold">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.length > 0 ? (
            projects.map((project) => (
              <TableRow key={project._id} className="hover:bg-muted/5">
                <TableCell className="font-medium text-base">
                  {project.title}
                </TableCell>
                <TableCell className="text-muted-foreground whitespace-normal line-clamp-2 max-w-[300px]">
                  <p className="line-clamp-2" title={project.description}>
                    {project.description}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs font-normal">
                        {tag}
                      </Badge>
                    ))}
                    {project.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs text-muted-foreground hover:bg-transparent">
                        +{project.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    {project.githubUrl && (
                      <Link
                        href={project.githubUrl}
                        target="_blank"
                        title="View Source"
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "h-8 w-8 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Github className="h-4 w-4" />
                      </Link>
                    )}
                    {project.liveUrl && (
                      <Link
                        href={project.liveUrl}
                        target="_blank"
                        title="Live Demo"
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "icon" }),
                          "h-8 w-8 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Globe className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/projects/${project._id}`}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }),
                      "gap-1 font-medium text-primary hover:text-primary/80 hover:bg-primary/5"
                    )}
                  >
                    Details <ArrowRight className="h-3 w-3" />
                  </Link>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                No projects found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
