"use client";

import { useState, useEffect } from "react";
import { createResearch, updateResearch, deleteResearch } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trash2, Edit2, Plus, Upload, X, FileText, Check } from "lucide-react";

interface Research {
  _id: string;
  title: string;
  abstract: string;
  documentUrl?: string;
  link?: string;
  type: "research_paper" | "patent";
  publicationDate?: string;
  isVisible: boolean;
}

interface ResearchManagerProps {
  initialResearch: Research[];
}

export default function ResearchManager({ initialResearch = [] }: ResearchManagerProps) {
  const [research, setResearch] = useState<Research[]>(initialResearch);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; url: string } | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    documentUrl: "",
    link: "",
    type: "research_paper" as "research_paper" | "patent",
    publicationDate: "",
    isVisible: true,
  });

  // Update research list from initial data
  useEffect(() => {
    setResearch(initialResearch);
  }, [initialResearch]);

  const resetForm = () => {
    setFormData({
      title: "",
      abstract: "",
      documentUrl: "",
      link: "",
      type: "research_paper",
      publicationDate: "",
      isVisible: true,
    });
    setEditingId(null);
    setUploadedFile(null);
    setUploadProgress(0);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      alert("File size exceeds 50MB limit");
      return;
    }

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Invalid file type. Only PDF, images, and Word documents are allowed.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          const percentComplete = (event.loaded / event.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          setUploadedFile({
            name: response.name,
            url: response.url,
          });
          setFormData((prev) => ({
            ...prev,
            documentUrl: response.url,
          }));
          setUploading(false);
          setUploadProgress(0);
        } else {
          const error = JSON.parse(xhr.responseText);
          alert(error.error || "Upload failed");
          setUploading(false);
        }
      });

      xhr.addEventListener("error", () => {
        alert("Upload failed. Please try again.");
        setUploading(false);
      });

      xhr.open("POST", "/api/upload/research");
      xhr.send(uploadFormData);
    } catch (error) {
      console.error("Error:", error);
      alert("Upload failed. Please try again.");
      setUploading(false);
    }
  };

  const handleEdit = (item: Research) => {
    setFormData({
      title: item.title,
      abstract: item.abstract,
      documentUrl: item.documentUrl || "",
      link: item.link || "",
      type: item.type,
      publicationDate: item.publicationDate ? item.publicationDate.split("T")[0] : "",
      isVisible: item.isVisible,
    });
    setEditingId(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formDataObj = new FormData();
    formDataObj.append("title", formData.title);
    formDataObj.append("abstract", formData.abstract);
    formDataObj.append("documentUrl", formData.documentUrl);
    formDataObj.append("link", formData.link);
    formDataObj.append("type", formData.type);
    formDataObj.append("publicationDate", formData.publicationDate);
    formDataObj.append("isVisible", String(formData.isVisible));

    try {
      let result;
      if (editingId) {
        result = await updateResearch(editingId, formDataObj);
      } else {
        result = await createResearch(formDataObj);
      }

      if (result.success) {
        alert(editingId ? "Research updated successfully!" : "Research added successfully!");
        resetForm();
        // Refresh the page to show latest data
        window.location.reload();
      } else {
        alert(result.error || "Failed to save research");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this research entry?")) return;

    setLoading(true);
    try {
      const result = await deleteResearch(id);
      if (result.success) {
        setResearch(research.filter((r) => r._id !== id));
        alert("Research deleted successfully!");
      } else {
        alert(result.error || "Failed to delete research");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form Section */}
      <div className="border border-slate-300 rounded-lg p-6 bg-white">
        <h3 className="text-2xl font-bold text-black mb-6">
          {editingId ? "Edit Research" : "Add New Research Paper / Patent"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label className="text-black font-semibold mb-2 block">Title *</Label>
            <Input
              type="text"
              placeholder="Research title or patent name"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>

          <div>
            <Label className="text-black font-semibold mb-2 block">Abstract *</Label>
            <Textarea
              placeholder="Brief description or abstract"
              value={formData.abstract}
              onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
              required
              rows={5}
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-black font-semibold mb-2 block">Type *</Label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    type: e.target.value as "research_paper" | "patent",
                  })
                }
                className="w-full bg-white border-2 border-slate-300 rounded-md px-3 py-2 text-black focus:border-blue-500"
              >
                <option value="research_paper">Research Paper</option>
                <option value="patent">Patent</option>
              </select>
            </div>

            <div>
              <Label className="text-black font-semibold mb-2 block">Publication Date</Label>
              <Input
                type="date"
                value={formData.publicationDate}
                onChange={(e) => setFormData({ ...formData, publicationDate: e.target.value })}
                className="bg-white border-2 border-slate-300 text-black focus:border-blue-500"
              />
            </div>
          </div>

          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-6">
            <div className="space-y-4">
              <div>
                <Label className="text-black font-semibold mb-3 block flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Upload Document (PDF, Image, or Word)
                </Label>
                <Input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,image/png,image/jpeg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="bg-white border-2 border-slate-300 text-black file:text-blue-600 file:font-semibold cursor-pointer"
                />
                <p className="text-xs text-slate-500 mt-2">Max file size: 50MB. Supported: PDF, PNG, JPG, DOC, DOCX</p>
              </div>

              {uploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-black">Uploading...</span>
                    <span className="text-sm text-slate-600">{Math.round(uploadProgress)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {uploadedFile && (
                <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-green-800">Upload Successful!</div>
                    <div className="text-sm text-green-700 mt-1 break-all font-mono">{uploadedFile.name}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadedFile(null);
                      setFormData((prev) => ({ ...prev, documentUrl: "" }));
                    }}
                    className="text-green-600 hover:text-green-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <Label className="text-black font-semibold mb-2 block">Document URL (Cloudinary)</Label>
            <Input
              type="url"
              placeholder="https://cloudinary.com/..."
              value={formData.documentUrl}
              onChange={(e) => setFormData({ ...formData, documentUrl: e.target.value })}
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
            <p className="text-xs text-slate-500 mt-2">Will be auto-filled after upload or paste Cloudinary URL directly</p>
          </div>

          <div>
            <Label className="text-black font-semibold mb-2 block">External Link</Label>
            <Input
              type="url"
              placeholder="https://example.com/paper"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>

          {editingId && (
            <div className="bg-blue-50 border-2 border-blue-300 p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="visibility"
                  checked={formData.isVisible}
                  onChange={(e) => setFormData({ ...formData, isVisible: e.target.checked })}
                  className="w-4 h-4 cursor-pointer"
                />
                <Label htmlFor="visibility" className="text-black font-semibold cursor-pointer mb-0">
                  ✓ Show this entry on main portfolio page
                </Label>
              </div>
              <p className="text-xs text-slate-600 mt-2 ml-7">Uncheck to hide this research entry from public view</p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 px-6 py-2"
            >
              <Plus className="w-4 h-4" />
              {editingId ? "Update Research" : "Add Research"}
            </Button>
            {editingId && (
              <Button
                type="button"
                onClick={resetForm}
                variant="outline"
                className="border-2 border-slate-300 text-black hover:bg-slate-100 px-6 py-2"
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </div>

      {/* Research List */}
      <div className="bg-white rounded-lg p-6">
        <h3 className="text-2xl font-bold text-black mb-6">
          Research Entries ({research.length})
        </h3>
        <div className="space-y-4">
          {research.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600 text-lg">
                No research entries yet. Add one to get started!
              </p>
            </div>
          ) : (
            research.map((item, index) => (
              <div
                key={item._id}
                className="border-2 border-slate-300 rounded-lg p-5 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h4 className="text-lg font-bold text-black flex-1">{item.title}</h4>
                      <span className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-full whitespace-nowrap">
                        {item.type === "research_paper" ? "📄 Paper" : "🏆 Patent"}
                      </span>
                    </div>

                    <p className="text-slate-700 text-sm mb-4 leading-relaxed">
                      {item.abstract}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-slate-600 flex-wrap">
                      {item.publicationDate && (
                        <span className="flex items-center gap-1 font-medium">
                          📅{" "}
                          {new Date(item.publicationDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      )}
                      {item.documentUrl && (
                        <a
                          href={item.documentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium flex items-center gap-1 px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-200"
                        >
                          <FileText className="w-4 h-4" />
                          Download
                        </a>
                      )}
                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-600 hover:text-purple-800 hover:underline font-medium flex items-center gap-1 px-3 py-1.5 bg-purple-50 rounded-lg border border-purple-200"
                        >
                          🔗 External Link
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <Button
                      onClick={() => handleEdit(item)}
                      variant="outline"
                      size="sm"
                      className="border-2 border-blue-500 text-blue-600 hover:bg-blue-50 px-4 py-2"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDelete(item._id)}
                      variant="outline"
                      size="sm"
                      className="border-2 border-red-500 text-red-600 hover:bg-red-50 px-4 py-2"
                      disabled={loading}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
