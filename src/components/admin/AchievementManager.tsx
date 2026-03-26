"use client";

import { useState, useEffect } from "react";
import { createAchievement, updateAchievement, deleteAchievement } from "@/app/actions/portfolio";
import { uploadImage } from "@/app/actions/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trash2, Edit2, Plus, Upload } from "lucide-react";

// Consistent date formatter to prevent hydration mismatches
const formatDate = (dateString: string | undefined) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

interface Achievement {
  _id: string;
  title: string;
  description: string;
  image?: string;
  category?: string;
  date?: string;
  credentialUrl?: string;
  isVisible: boolean;
}

interface AchievementManagerProps {
  initialAchievements: Achievement[];
}

export default function AchievementManager({ initialAchievements = [] }: AchievementManagerProps) {
  const [achievements, setAchievements] = useState<Achievement[]>(initialAchievements);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image: "",
    category: "",
    date: "",
    credentialUrl: "",
  });

  useEffect(() => {
    setAchievements(initialAchievements);
  }, [initialAchievements]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      image: "",
      category: "",
      date: "",
      credentialUrl: "",
    });
    setEditingId(null);
  };

  const handleEdit = (item: Achievement) => {
    setFormData({
      title: item.title,
      description: item.description,
      image: item.image || "",
      category: item.category || "",
      date: item.date ? item.date.split("T")[0] : "",
      credentialUrl: item.credentialUrl || "",
    });
    setEditingId(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    try {
      const result = await uploadImage(uploadFormData);
      if (result.success) {
        setFormData({ ...formData, image: result.url || "" });
        alert("Image uploaded successfully!");
      } else {
        alert(result.error || "Failed to upload image");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Error uploading image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formDataObj = new FormData();
    formDataObj.append("title", formData.title);
    formDataObj.append("description", formData.description);
    formDataObj.append("image", formData.image);
    formDataObj.append("category", formData.category);
    formDataObj.append("date", formData.date);
    formDataObj.append("credentialUrl", formData.credentialUrl);

    try {
      let result;
      if (editingId) {
        result = await updateAchievement(editingId, formDataObj);
      } else {
        result = await createAchievement(formDataObj);
      }

      if (result.success) {
        alert(editingId ? "Achievement updated successfully!" : "Achievement added successfully!");
        window.location.reload();
      } else {
        alert(result.error || "Failed to save achievement");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this achievement?")) return;

    setLoading(true);
    try {
      const result = await deleteAchievement(id);
      if (result.success) {
        setAchievements(achievements.filter((a) => a._id !== id));
        alert("Achievement deleted successfully!");
      } else {
        alert(result.error || "Failed to delete achievement");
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
          {editingId ? "Edit Achievement" : "Add New Achievement"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label className="text-black font-semibold mb-2 block">Title *</Label>
            <Input
              type="text"
              placeholder="Achievement title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>

          <div>
            <Label className="text-black font-semibold mb-2 block">Description *</Label>
            <Textarea
              placeholder="Detailed description of the achievement"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-black font-semibold mb-2 block">Category</Label>
              <Input
                type="text"
                placeholder="e.g., Award, Certification, Recognition"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
              />
            </div>

            <div>
              <Label className="text-black font-semibold mb-2 block">Date</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="bg-white border-2 border-slate-300 text-black focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <Label className="text-black font-semibold mb-2 block">Achievement Image (Cloudinary)</Label>
            <div className="flex gap-2">
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadingImage}
                className="bg-white border-2 border-slate-300 text-black focus:border-blue-500"
              />
              {uploadingImage && <span className="text-slate-600">Uploading...</span>}
            </div>
            {formData.image && (
              <div className="mt-3">
                <p className="text-sm text-slate-600 mb-2">Preview:</p>
                <img
                  src={formData.image}
                  alt="Achievement preview"
                  className="h-32 w-32 object-cover rounded-lg border-2 border-slate-300"
                />
              </div>
            )}
          </div>

          <div>
            <Label className="text-black font-semibold mb-2 block">Credential URL</Label>
            <Input
              type="url"
              placeholder="https://example.com/credential"
              value={formData.credentialUrl}
              onChange={(e) => setFormData({ ...formData, credentialUrl: e.target.value })}
              className="bg-white border-2 border-slate-300 text-black placeholder:text-slate-400 focus:border-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={loading || uploadingImage}
              className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 px-6 py-2"
            >
              <Plus className="w-4 h-4" />
              {editingId ? "Update Achievement" : "Add Achievement"}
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

      {/* Achievements List */}
      <div className="bg-white rounded-lg p-6">
        <h3 className="text-2xl font-bold text-black mb-6">
          Achievements ({achievements.length})
        </h3>
        <div className="space-y-4">
          {achievements.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600 text-lg">
                No achievements yet. Add one to get started!
              </p>
            </div>
          ) : (
            achievements.map((item) => (
              <div
                key={item._id}
                className="border-2 border-slate-300 rounded-lg p-5 bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-16 w-16 object-cover rounded-lg flex-shrink-0 border border-slate-300"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-black">{item.title}</h4>
                        {item.category && (
                          <p className="text-sm text-slate-600 font-semibold">{item.category}</p>
                        )}
                        <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                        {item.date && (
                          <p className="text-xs text-slate-500 mt-2">
                            Date: {formatDate(item.date)}
                          </p>
                        )}
                        {item.credentialUrl && (
                          <a
                            href={item.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline mt-1 inline-block"
                          >
                            View Credential →
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(item)}
                      className="border-2 border-slate-300 text-black hover:bg-slate-200"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(item._id)}
                      className="bg-red-600 hover:bg-red-700"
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
