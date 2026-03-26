"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Upload, Calendar } from "lucide-react";
import { createProject, updateProject } from "@/app/actions/projects";

interface ProjectFormProps {
  initialData?: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function ProjectForm({ initialData, open, onOpenChange, onSuccess }: ProjectFormProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!initialData?._id;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    
    // Explicitly handle switch
    // Note: formData doesn't capture unchecked checkbox/switch easily if not hidden input, 
    // but we can parse it manually or rely on form logic
    // Actually, radix-switch doesn't use name attribute directly like native checkbox unless we wrap it or use hidden input.
    // We'll manage visible state separately to inject into FormData
    formData.set("isVisible", String(isVisible));
    formData.set("tags", tags);

    try {
      if (isEditing) {
        await updateProject(initialData._id, formData);
      } else {
        await createProject(formData);
      }
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Local state for complex inputs
  const [isVisible, setIsVisible] = useState(initialData?.isVisible || false);
  const [tags, setTags] = useState(initialData?.tags?.join(", ") || "");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Project" : "Add New Project"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update project details." : "Create a new portfolio project."}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={initialData?.title} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="isVisible" className="block mb-2">Visibility</Label>
              <div className="flex items-center gap-2 border p-2 rounded-md">
                <Switch 
                  id="isVisible" 
                  checked={isVisible} 
                  onCheckedChange={setIsVisible} 
                />
                <span className="text-sm text-muted-foreground">{isVisible ? "Public" : "Hidden (Draft)"}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description" 
              name="description" 
              className="min-h-[100px]" 
              defaultValue={initialData?.description} 
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="githubUrl">GitHub URL</Label>
              <Input id="githubUrl" name="githubUrl" defaultValue={initialData?.githubUrl} placeholder="https://github.com/..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="liveUrl">Live Demo URL</Label>
              <Input id="liveUrl" name="liveUrl" defaultValue={initialData?.liveUrl} placeholder="https://..." />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma separated)</Label>
            <Input 
              id="tags" 
              value={tags} 
              onChange={(e) => setTags(e.target.value)} 
              placeholder="React, MongoDB, Node.js" 
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="readme">README (Markdown)</Label>
            <Textarea
              id="readme"
              name="readme"
              defaultValue={initialData?.readme}
              className="min-h-[200px] font-mono text-xs"
              placeholder="# Project..."
            />
          </div>

          {initialData?.fileStructure && (
            <input type="hidden" name="fileStructure" value={JSON.stringify(initialData.fileStructure)} />
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input type="date" id="startDate" name="startDate" defaultValue={initialData?.startDate?.split('T')[0]} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input type="date" id="endDate" name="endDate" defaultValue={initialData?.endDate?.split('T')[0]} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Banner Image (Upload)</Label>
            <Input id="image" name="image" type="file" accept="image/*" />
            {initialData?.image && (
                <div className="mt-2 text-xs text-muted-foreground">
                    Current: <a href={initialData.image} target="_blank" className="underline truncate block w-48">{initialData.image}</a>
                </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
