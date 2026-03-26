"use client";

import { useState, useEffect } from "react";
import { createResearch, updateResearch, deleteResearch } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trash2, Edit2, Plus } from "lucide-react";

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
  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    documentUrl: "",
    link: "",
    type: "research_paper" as "research_paper" | "patent",
    publicationDate: "",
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
    });
    setEditingId(null);
  };

  const handleEdit = (item: Research) => {
    setFormData({
      title: item.title,
      abstract: item.abstract,
      documentUrl: item.documentUrl || "",
      link: item.link || "",
      type: item.type,
      publicationDate: item.publicationDate ? item.publicationDate.split("T")[0] : "",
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

    try {
      let result;
      if (editingId) {
        result = await updateResearch(editingId, formDataObj);
      } else {
        result = await createResearch(formDataObj);
      }

      if (result.success) {
        alert(editingId ? "Research updated successfully!" : "Research added successfully!");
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

          <div>
            <Label className="text-black font-semibold mb-2 block">Document URL (Cloudinary)</Label>
            <Input
              type="url"
              placeholder="https://cloudinary.com/..."
              value={formData.documentUrl}
              onChange={(e) => setFormData({ ...formData, documentUrl: e.target.value })}
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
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
                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium flex items-center gap-1"
                        >
                          📥 Download
                        </a>
                      )}
                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline font-medium flex items-center gap-1"
                        >
                          🔗 Link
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
