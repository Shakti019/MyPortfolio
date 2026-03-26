"use client";

import { useState, useEffect } from "react";
import { updatePageContent } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { Loader2, Save, Pencil, FileText, ExternalLink } from "lucide-react";

interface AboutData {
  title: string;
  content: string;
  imageUrl?: string;
  resumeUrl?: string; // Optional
}

export default function AboutForm({ initialData }: { initialData?: AboutData }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState<AboutData>({
    title: initialData?.title || "",
    content: initialData?.content || "",
    imageUrl: initialData?.imageUrl || "",
    resumeUrl: initialData?.resumeUrl || "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        content: initialData.content || "",
        imageUrl: initialData.imageUrl || "",
        resumeUrl: initialData.resumeUrl || "",
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res: any = await updatePageContent({ about: formData });

      if (res?.error) {
        alert(res.error);
      } else {
        setIsEditing(false);
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      alert("Failed to update about section");
    } finally {
      setLoading(false);
    }
  };

  if (!isEditing) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="space-y-1">
             <CardTitle>About Section</CardTitle>
             <CardDescription>Your professional bio and introduction.</CardDescription>
          </div>
          <Button onClick={() => setIsEditing(true)} size="sm" variant="outline" className="gap-2">
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h3 className="font-bold text-lg text-foreground mb-2">{formData.title || "About Me"}</h3>
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                    {formData.content || "No content added yet."}
                </p>
            </div>
            {(formData.imageUrl || formData.resumeUrl) && (
              <div className="flex flex-wrap gap-4 pt-4 border-t">
                  {formData.imageUrl && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                           <span className="font-medium">Image:</span>
                           <code className="bg-slate-100 px-2 py-1 rounded">{formData.imageUrl.split('/').pop()}</code>
                      </div>
                  )}
                   {formData.resumeUrl && (
                      <div className="flex items-center gap-2">
                           <FileText className="h-4 w-4 text-blue-600" />
                           <a href={formData.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs font-medium flex items-center gap-1">
                              Resume <ExternalLink className="h-3 w-3" />
                           </a>
                      </div>
                  )}
              </div>
            )}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* View Card */}
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div className="space-y-1">
             <CardTitle>About Section</CardTitle>
             <CardDescription>Your professional bio and introduction.</CardDescription>
          </div>
          <Button onClick={() => setIsEditing(true)} size="sm" variant="outline" className="gap-2">
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <h3 className="font-bold text-lg text-foreground mb-2">{formData.title || "About Me"}</h3>
                <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">
                    {formData.content || "No content added yet."}
                </p>
            </div>
            {(formData.imageUrl || formData.resumeUrl) && (
              <div className="flex flex-wrap gap-4 pt-4 border-t">
                  {formData.imageUrl && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                           <span className="font-medium">Image:</span>
                           <code className="bg-slate-100 px-2 py-1 rounded">{formData.imageUrl.split('/').pop()}</code>
                      </div>
                  )}
                   {formData.resumeUrl && (
                      <div className="flex items-center gap-2">
                           <FileText className="h-4 w-4 text-blue-600" />
                           <a href={formData.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs font-medium flex items-center gap-1">
                              Resume <ExternalLink className="h-3 w-3" />
                           </a>
                      </div>
                  )}
              </div>
            )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit About Section</DialogTitle>
            <DialogDescription>Update your professional bio and introduction.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. About Me"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Content (HTML or Markdown allowed)</Label>
              <Textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="Write about yourself..."
                rows={6}
                required
                className="resize-y"
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                  <Label htmlFor="imageUrl">Profile Image URL (Optional)</Label>
                  <Input
                  id="imageUrl"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="/images/profile.png"
                  />
              </div>

              <div className="space-y-2">
                  <Label htmlFor="resumeUrl">Resume URL (Optional)</Label>
                  <Input
                  id="resumeUrl"
                  name="resumeUrl"
                  value={formData.resumeUrl}
                  onChange={handleChange}
                  placeholder="/files/resume.pdf"
                  />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={loading}>
                  Cancel
              </Button>
               <Button type="submit" disabled={loading} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {loading ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
