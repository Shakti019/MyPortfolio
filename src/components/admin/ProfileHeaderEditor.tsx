"use client";

import { useState, useRef, useEffect } from "react";
import { updateLinkedInProfile } from "@/app/actions/linkedin";
import { uploadImage } from "@/app/actions/upload"; 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Save, Image as ImageIcon, Upload, Pencil, X } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function ProfileHeaderEditor({ initialData }: { initialData: any }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    headline: "",
    about: "",
    profileImage: "",
    profileUrl: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        fullName: initialData.fullName || "",
        headline: initialData.headline || "",
        about: initialData.about || "",
        profileImage: initialData.profileImage || "",
        profileUrl: initialData.profileUrl || "",
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await handleImageUpload(file);
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (JPEG, PNG, WEBP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size should be less than 5MB.");
      return;
    }

    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);

      const result: any = await uploadImage(data);
      
      if (result.success && result.url) {
        setFormData((prev) => ({ ...prev, profileImage: result.url }));
        alert("Image uploaded successfully!");
      } else {
        throw new Error(result?.error || "Upload failed");
      }
    } catch (error: any) {
      console.error("Upload error:", error);
      alert(`Upload failed: ${error.message || "Unknown error"}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updatePayload = {
        ...initialData,
        ...formData
      };

      const result: any = await updateLinkedInProfile(updatePayload);
      if (result.error) {
        alert("Error updating profile: " + result.error);
      } else {
        setIsEditing(false);
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (!isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Profile</h2>
            <p className="text-muted-foreground">
              Your personal branding and main display information.
            </p>
          </div>
          <Button onClick={() => setIsEditing(true)} className="gap-2" size="lg">
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        </div>

        <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-8">
                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                     <div className="relative w-40 h-40 rounded-full overflow-hidden border-4 border-white shadow-lg bg-slate-100 flex-shrink-0">
                        {formData.profileImage ? (
                             // eslint-disable-next-line @next/next/no-img-element
                            <img 
                                src={formData.profileImage} 
                                alt="Profile" 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <ImageIcon className="h-16 w-16" />
                             </div>
                        )}
                     </div>
                     <div className="space-y-4 flex-1">
                        <div>
                            <h3 className="text-3xl font-bold text-foreground mb-1">{formData.fullName || "Your Name"}</h3>
                            <p className="text-lg text-primary/80 font-medium mb-3">{formData.headline || "Your Headline"}</p>
                        </div>
                        {formData.about && (
                            <p className="text-foreground/70 max-w-2xl leading-relaxed">{formData.about}</p>
                        )}
                        {formData.profileUrl && (
                            <a href={formData.profileUrl} target="_blank" rel="noreferrer" className="inline-block text-blue-600 hover:underline text-sm font-medium">
                                View Full Profile →
                            </a>
                        )}
                     </div>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
         <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Edit Profile</h2>
            <p className="text-muted-foreground">
              Update your personal information.
            </p>
          </div>
      </div>

      <Card className="border-2 border-primary bg-slate-50/50">
        <CardContent className="pt-8">
          <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-10">
            {/* Left Column - Image Upload */}
            <div className="w-full lg:w-1/3 flex flex-col items-center gap-6">
                <div className="relative group cursor-pointer" onClick={triggerFileInput}>
                <div 
                    className={`relative w-52 h-52 rounded-full overflow-hidden border-4 border-background shadow-xl ring-2 ring-muted transition-all ${uploading ? 'opacity-50' : 'group-hover:ring-primary'}`}
                >
                    {formData.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                        src={formData.profileImage} 
                        alt="Profile" 
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    ) : (
                    <div className="w-full h-full bg-muted flex flex-col items-center justify-center text-muted-foreground">
                        <ImageIcon className="h-14 w-14 mb-2 opacity-40" />
                        <span className="text-xs font-medium">No Image</span>
                    </div>
                    )}
                    
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white font-medium">
                    <Upload className="h-6 w-6 mb-1" />
                    <span className="text-xs">Change Photo</span>
                    </div>
                </div>
                
                {uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-background/50 rounded-full">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                )}
                </div>

                <div className="flex flex-col items-center gap-3 w-full">
                <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={triggerFileInput}
                    disabled={uploading}
                    className="w-full gap-2"
                >
                    <Upload className="h-4 w-4" />
                    {uploading ? "Uploading..." : "Upload Photo"}
                </Button>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileSelect}
                />
                <p className="text-xs text-muted-foreground text-center">
                    Recommended: Square JPG/PNG, max 5MB.
                </p>
                </div>
            </div>

            {/* Right Column - Form Fields */}
            <div className="flex-1 space-y-6">
                <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                            id="fullName"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            placeholder="John Doe"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="headline">Headline / Job Title</Label>
                        <Input
                            id="headline"
                            name="headline"
                            value={formData.headline}
                            onChange={handleChange}
                            placeholder="E.g. Full Stack Developer | UI/UX Designer"
                        />
                    </div>
                
                     <div className="space-y-2">
                        <Label htmlFor="about">Brief Bio</Label>
                        <Textarea
                            id="about"
                            name="about"
                            value={formData.about}
                            onChange={handleChange}
                            placeholder="Brief introduction for the hero section..."
                            rows={4}
                            className="resize-none"
                        />
                    </div>

                     <div className="space-y-2">
                        <Label htmlFor="profileUrl">Portfolio URL</Label>
                         <Input
                            id="profileUrl"
                            name="profileUrl"
                            value={formData.profileUrl}
                            onChange={handleChange}
                            placeholder="https://yourportfolio.com"
                        />
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-2 pt-6 border-t">
                    <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={loading}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={loading} className="gap-2">
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {loading ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
