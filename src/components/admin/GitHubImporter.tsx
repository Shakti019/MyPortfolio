"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { fetchGitHubRepos, fetchRepoDetails } from "@/app/actions/projects";
import { Github, Loader2, GitFork, Star, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GitHubImportModalProps {
  onImport: (repo: any) => void;
}

export function GitHubImportModal({ onImport }: GitHubImportModalProps) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [repos, setRepos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleFetch = async () => {
    if (!username) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchGitHubRepos(username);
      if (Array.isArray(data)) {
        setRepos(data);
      } else {
        setError("Failed to fetch repositories. Check username.");
      }
    } catch (err) {
      setError("An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleImportClick = async (repo: any) => {
    setImportingId(repo.githubId);
    try {
      const details = await fetchRepoDetails(repo.owner, repo.repoName);
      onImport({ ...repo, ...details });
      setOpen(false);
    } catch (e) {
      console.error("Failed to import details", e);
      // Fallback: import without details if detail fetch fails
      onImport(repo);
      setOpen(false);
    } finally {
      setImportingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
        <Github className="h-4 w-4" />
        Sync from GitHub
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Import from GitHub</DialogTitle>
          <DialogDescription>
            Enter a GitHub username to fetch public repositories.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex gap-2 py-4">
          <Input 
            placeholder="GitHub Username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          />
          <Button onClick={handleFetch} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Fetch"}
          </Button>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <ScrollArea className="flex-1 border rounded-md p-4">
          <div className="space-y-4">
            {repos.map((repo) => (
              <div key={repo.githubId} className="flex items-start justify-between p-3 border rounded-lg hover:bg-muted/50">
                <div className="space-y-1">
                  <h4 className="font-semibold flex items-center gap-2">
                    {repo.title}
                    {repo.forks > 0 && <Badge variant="secondary" className="text-xs"><GitFork className="h-3 w-3 mr-1"/>{repo.forks}</Badge>}
                  </h4>
                  <p className="text-sm text-muted-foreground line-clamp-2">{repo.description || "No description provided."}</p>
                  <div className="flex gap-2 text-xs text-muted-foreground pt-1">
                    {repo.tags.map((tag: string) => <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>)}
                    <span className="flex items-center gap-1"><Star className="h-3 w-3" /> {repo.stars}</span>
                  </div>
                </div>
                <Button size="sm" onClick={() => handleImportClick(repo)} disabled={!!importingId}>
                  {importingId === repo.githubId ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                        <Download className="h-4 w-4 mr-2" /> Import
                    </>
                  )}
                </Button>
              </div>
            ))}
            {repos.length === 0 && !loading && !error && (
              <div className="text-center text-muted-foreground py-8">
                No repositories found. Try searching.
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
