import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/button-variants"
import Link from "next/link"
import { Github, Globe, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface Project {
  _id: string;
  title: string;
  description: string;
  image: string;
  githubUrl?: string;
  liveUrl?: string;
  tags?: string[];
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="flex flex-col h-full bg-white dark:bg-gray-800 shadow-md transform hover:scale-105 transition-transform duration-300">
      <Link href={`/projects/${project._id}`} className="block group">
        <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground">No Preview</span>
                </div>
            )}
        </div>
        <CardHeader>
            <CardTitle className="group-hover:text-primary transition-colors">{project.title}</CardTitle>
            <CardDescription className="line-clamp-2">{project.description}</CardDescription>
        </CardHeader>
      </Link>
      <CardContent className="flex-grow">
        <div className="flex flex-wrap gap-2 mt-2">
          {project.tags?.slice(0, 4).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
           {project.tags && project.tags.length > 4 && (
            <Badge variant="outline">+{project.tags.length - 4}</Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-3 pt-2">
        <Link 
            href={`/projects/${project._id}`} 
            className={cn(buttonVariants({ variant: "default", size: "sm" }), "w-full group")}
        >
            View Details <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <div className="flex w-full justify-between gap-2">
            {project.githubUrl && (
            <Link 
                href={project.githubUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-1")}
            >
                <Github className="mr-2 h-4 w-4" /> GitHub
            </Link>
            )}
            {project.liveUrl && (
            <Link 
                href={project.liveUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-1")}
            >
                <Globe className="mr-2 h-4 w-4" /> Live
            </Link>
            )}
        </div>
      </CardFooter>
    </Card>
  )
}
