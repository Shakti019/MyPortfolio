"use client";

import { useState } from "react";
import { createCV, deleteCV } from "@/app/actions/portfolio";
import { uploadCV } from "@/app/actions/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, Trash2, Plus, Upload, Download, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface CV {
  _id: string;
  title: string;
  url: string;
  fileSize?: number;
  uploadedAt?: string;
}

export default function CVManager({ cvs }: { cvs: CV[] }) {
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [cvTitle, setCVTitle] = useState("");
  const [cvFile, setCVFile] = useState<File | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const router = useRouter();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate PDF
      if (!file.type.includes("pdf")) {
        alert("Please select a PDF file");
        return;
      }
      // Validate size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10MB");
        return;
      }
      setCVFile(file);
    }
  };

  const handleUploadCV = async () => {
    if (!cvTitle.trim() || !cvFile) {
      alert("Please enter a title and select a file");
      return;
    }

    setIsUploading(true);
    try {
      // Create FormData for server action
      const formData = new FormData();
      formData.append("file", cvFile);

      // Upload to Cloudinary via server action
      const uploadResult = await uploadCV(formData);

      if (!uploadResult.success) {
        alert(uploadResult.error || "Upload failed");
        setIsUploading(false);
        return;
      }

      // Save CV metadata to database
      const result = await createCV(cvTitle, uploadResult.url!, uploadResult.fileSize!);

      if (result?.error) {
        alert(result.error);
      } else {
        setCVTitle("");
        setCVFile(null);
        setShowDialog(false);
        router.refresh();
        // Show success message
        alert("CV uploaded successfully! It's now automatically added to your About section and visible on your portfolio.");
      }
    } catch (error: any) {
      alert(error.message || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this CV?")) return;

    setLoading(true);
    const result = await deleteCV(id);
    if (result?.error) {
      alert(result.error);
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Recently added";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Upload Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">CV/Resume</h2>
          <p className="text-sm text-muted-foreground mt-1">{cvs.length} CV(s) uploaded</p>
        </div>
        <Button
          onClick={() => setShowDialog(true)}
          className="gap-2 bg-slate-900 hover:bg-slate-800 text-white"
        >
          <Plus className="h-4 w-4" /> Upload CV
        </Button>
      </div>

      {/* Upload Modal */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload New CV</DialogTitle>
            <DialogDescription>Add a PDF resume/CV to your portfolio</DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* CV Title */}
            <div className="space-y-2">
              <Label htmlFor="cv-title">CV Title *</Label>
              <Input
                id="cv-title"
                placeholder="e.g., Resume 2024, Full Stack CV"
                value={cvTitle}
                onChange={(e) => setCVTitle(e.target.value)}
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label htmlFor="cv-file">Select PDF File *</Label>
              <div className="relative">
                <input
                  id="cv-file"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50 hover:bg-gray-100 transition">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">
                    {cvFile ? cvFile.name : "Click to select PDF"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Up to 10MB</p>
                </div>
              </div>
              {cvFile && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  ✓ {cvFile.name} ({formatFileSize(cvFile.size)})
                </p>
              )}
            </div>

            {/* Upload Button */}
            <div className="flex gap-3 pt-4 border-t justify-end">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleUploadCV}
                disabled={isUploading || !cvTitle.trim() || !cvFile}
                className="gap-2 bg-slate-900 hover:bg-slate-800 text-white"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" /> Upload CV
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* CVs Grid */}
      <div className="space-y-4">
        {cvs.length > 0 ? (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {cvs.map((cv) => (
              <Card key={cv._id} className="relative group hover:shadow-lg transition-shadow overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <FileText className="h-5 w-5 text-blue-500" />
                        {cv.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {formatDate(cv.uploadedAt)}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-3">
                    {/* File Info */}
                    <div className="text-xs space-y-1">
                      <p className="text-gray-600">
                        <span className="font-medium">Size:</span> {formatFileSize(cv.fileSize)}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-1 border-blue-200 text-blue-600 hover:bg-blue-50"
                        onClick={() => window.open(cv.url, "_blank")}
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:bg-red-50 h-9 w-9 p-0"
                        onClick={() => handleDelete(cv._id)}
                        disabled={loading}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="py-12 text-center bg-slate-50 rounded-lg border border-dashed">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground mb-4">No CVs uploaded yet.</p>
            <Button
              onClick={() => setShowDialog(true)}
              variant="outline"
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Upload Your First CV
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
