"use client";

import { useState, ChangeEvent } from "react";
import { updateLinkedInProfile, fetchLinkedInProfile, importLinkedInArchive } from "@/app/actions/linkedin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Loader2, Save, Download } from "lucide-react";
import { useRouter } from "next/navigation";

interface Experience {
  _id?: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

interface Education {
  _id?: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
}

interface LinkedInProfile {
  _id?: string;
  fullName: string;
  headline: string;
  location: string;
  about: string;
  profileImage: string;
  coverImage: string;
  profileUrl: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
}

export default function LinkedInForm({ initialData }: { initialData: Partial<LinkedInProfile> }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [files, setFiles] = useState<{ experience: File | null; education: File | null; skills: File | null }>({
    experience: null,
    education: null,
    skills: null,
  });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, type: 'experience' | 'education' | 'skills') => {
    if (e.target.files && e.target.files[0]) {
      setFiles((prev) => ({ ...prev, [type]: e.target.files![0] }));
    }
  };

  const handleImport = async () => {
    if (!files.experience && !files.education && !files.skills) {
      alert("Please select at least one CSV file to import.");
      return;
    }

    setImportLoading(true);
    try {
      const formData = new FormData();
      if (files.experience) formData.append("experience", files.experience);
      if (files.education) formData.append("education", files.education);
      if (files.skills) formData.append("skills", files.skills);

      const result: any = await importLinkedInArchive(formData);
      if (result.success) {
        alert(`Import successful! Added ${result.imported?.experience || 0} experiences, ${result.imported?.education || 0} education entries, and ${result.imported?.skills || 0} skills.`);
        router.refresh(); // This will refresh the page to show new data
      } else {
        alert(result.error || "Import failed.");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during import.");
    } finally {
      setImportLoading(false);
    }
  };
  const [isSyncing, setIsSyncing] = useState(false);
  const [formData, setFormData] = useState<LinkedInProfile>({
    fullName: initialData.fullName || "",
    headline: initialData.headline || "",
    location: initialData.location || "",
    about: initialData.about || "",
    profileImage: initialData.profileImage || "",
    coverImage: initialData.coverImage || "",
    profileUrl: initialData.profileUrl || "",
    experience: initialData.experience || [],
    education: initialData.education || [],
    skills: initialData.skills || [],
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Experience Handlers
  const addExperience = () => {
    setFormData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          title: "",
          company: "",
          location: "",
          startDate: "",
          endDate: "",
          isCurrent: false,
          description: "",
        },
      ],
    }));
  };

  const updateExperience = (index: number, field: keyof Experience, value: any) => {
    const newExperience = [...formData.experience];
    newExperience[index] = { ...newExperience[index], [field]: value };
    setFormData((prev) => ({ ...prev, experience: newExperience }));
  };

  const removeExperience = (index: number) => {
    const newExperience = formData.experience.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, experience: newExperience }));
  };

  // Education Handlers
  const addEducation = () => {
    setFormData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          school: "",
          degree: "",
          fieldOfStudy: "",
          startDate: "",
          endDate: "",
        },
      ],
    }));
  };

  const updateEducation = (index: number, field: keyof Education, value: any) => {
    const newEducation = [...formData.education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setFormData((prev) => ({ ...prev, education: newEducation }));
  };

  const removeEducation = (index: number) => {
    const newEducation = formData.education.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, education: newEducation }));
  };

  // Skills Handlers
  const handleSkillsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const skillsArray = e.target.value.split(",").map((s) => s.trim());
    setFormData((prev) => ({ ...prev, skills: skillsArray }));
  };

  const handleSync = async () => {
    if (!formData.profileUrl) {
      alert("Please enter a LinkedIn Profile URL first.");
      return;
    }
    
    setIsSyncing(true);
    try {
      const result = await fetchLinkedInProfile(formData.profileUrl);
      if (result.success && result.data) {
        // Only update fields that are returned and not empty, or overwrite?
        // Let's overwrite basic fields
        setFormData((prev) => ({
          ...prev,
          fullName: result.data.fullName || prev.fullName,
          headline: result.data.headline || prev.headline,
          profileImage: result.data.profileImage || prev.profileImage,
          about: result.data.about || prev.about,
          profileUrl: result.data.profileUrl || prev.profileUrl,
        }));
        alert("Profile synced successfully from LinkedIn (Basic Info)!");
      } else {
        alert(result.message || result.error || "Failed to sync profile");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during sync");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await updateLinkedInProfile(formData);
      if (result.error) {
        alert("Error updating profile: " + result.error);
      } else {
        alert("Profile updated successfully!");
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-end gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="syncUrl">LinkedIn Profile URL (for Sync)</Label>
              <Input
                id="syncUrl"
                name="profileUrl"
                placeholder="https://www.linkedin.com/in/username"
                value={formData.profileUrl}
                onChange={handleChange}
              />
            </div>
            <Button 
              type="button" 
              onClick={handleSync}
              disabled={isSyncing || !formData.profileUrl}
              variant="secondary"
            >
              {isSyncing ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Download className="h-4 w-4 mr-2" />}
              Sync from LinkedIn
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Enter your LinkedIn URL and click Sync to attempt fetching basic profile info (Name, Headline, Image).
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="import">Import Data</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Basic details about your LinkedIn profile.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                  <Label htmlFor="headline">Headline</Label>
                  <Input
                    id="headline"
                    name="headline"
                    value={formData.headline}
                    onChange={handleChange}
                    placeholder="Software Engineer"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="San Francisco, CA"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="about">About</Label>
                <Textarea
                  id="about"
                  name="about"
                  value={formData.about}
                  onChange={handleChange}
                  placeholder="Tell us about yourself..."
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="profileImage">Profile Image URL</Label>
                  <Input
                    id="profileImage"
                    name="profileImage"
                    value={formData.profileImage}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="coverImage">Cover Image URL</Label>
                  <Input
                    id="coverImage"
                    name="coverImage"
                    value={formData.coverImage}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profileUrl">LinkedIn Profile URL</Label>
                <Input
                  id="profileUrl"
                  name="profileUrl"
                  value={formData.profileUrl}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experience" className="space-y-4 pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Experience</CardTitle>
                <CardDescription>Manage your work experience.</CardDescription>
              </div>
              <Button type="button" onClick={addExperience} size="sm">
                <Plus className="mr-2 h-4 w-4" /> Add Experience
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {formData.experience.map((exp, index) => (
                <div key={index} className="relative rounded-md border p-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 text-destructive hover:text-destructive/90"
                    onClick={() => removeExperience(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Title</Label>
                        <Input
                          value={exp.title}
                          onChange={(e) => updateExperience(index, "title", e.target.value)}
                          placeholder="Software Engineer"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Company</Label>
                        <Input
                          value={exp.company}
                          onChange={(e) => updateExperience(index, "company", e.target.value)}
                          placeholder="Acme Corp"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Location</Label>
                        <Input
                          value={exp.location}
                          onChange={(e) => updateExperience(index, "location", e.target.value)}
                          placeholder="Remote"
                        />
                      </div>
                      <div className="flex items-center space-x-2 pt-8">
                        <Switch
                          checked={exp.isCurrent}
                          onCheckedChange={(checked) => updateExperience(index, "isCurrent", checked)}
                        />
                        <Label>Currently Working Here</Label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          value={exp.startDate}
                          onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                          placeholder="Jan 2020"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          value={exp.endDate}
                          onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                          placeholder="Present"
                          disabled={exp.isCurrent}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={exp.description}
                        onChange={(e) => updateExperience(index, "description", e.target.value)}
                        placeholder="Describe your role..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="education" className="space-y-4 pt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Education</CardTitle>
                <CardDescription>Manage your educational background.</CardDescription>
              </div>
              <Button type="button" onClick={addEducation} size="sm">
                <Plus className="mr-2 h-4 w-4" /> Add Education
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {formData.education.map((edu, index) => (
                <div key={index} className="relative rounded-md border p-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 text-destructive hover:text-destructive/90"
                    onClick={() => removeEducation(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>School</Label>
                        <Input
                          value={edu.school}
                          onChange={(e) => updateEducation(index, "school", e.target.value)}
                          placeholder="University of Tech"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Degree</Label>
                        <Input
                          value={edu.degree}
                          onChange={(e) => updateEducation(index, "degree", e.target.value)}
                          placeholder="Bachelor's"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Field of Study</Label>
                      <Input
                        value={edu.fieldOfStudy}
                        onChange={(e) => updateEducation(index, "fieldOfStudy", e.target.value)}
                        placeholder="Computer Science"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Start Date</Label>
                        <Input
                          value={edu.startDate}
                          onChange={(e) => updateEducation(index, "startDate", e.target.value)}
                          placeholder="2016"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>End Date</Label>
                        <Input
                          value={edu.endDate}
                          onChange={(e) => updateEducation(index, "endDate", e.target.value)}
                          placeholder="2020"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="skills" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Skills</CardTitle>
              <CardDescription>Enter your skills separated by commas.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="skills">Skills (comma separated)</Label>
                <Textarea
                  id="skills"
                  name="skills"
                  value={formData.skills.join(", ")}
                  onChange={handleSkillsChange}
                  placeholder="React, TypeScript, Node.js..."
                  className="min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="import" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Import LinkedIn Archive</CardTitle>
              <CardDescription>
                Upload your LinkedIn data archive (CSV files) to import experience, education, and skills.
                <br />
                <span className="text-xs text-muted-foreground">
                  Export from LinkedIn Settings &gt; Data Privacy &gt; Get a copy of your data &gt; Pick &quot;Skills&quot;, &quot;Experience&quot;, &quot;Education&quot;.
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="experienceFile">Experience (Experience.csv)</Label>
                  <Input
                    id="experienceFile"
                    type="file"
                    accept=".csv"
                    onChange={(e) => handleFileChange(e, "experience")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="educationFile">Education (Education.csv)</Label>
                  <Input
                    id="educationFile"
                    type="file"
                    accept=".csv"
                    onChange={(e) => handleFileChange(e, "education")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skillsFile">Skills (Skills.csv)</Label>
                  <Input
                    id="skillsFile"
                    type="file"
                    accept=".csv"
                    onChange={(e) => handleFileChange(e, "skills")}
                  />
                </div>
                <Button type="button" onClick={handleImport} disabled={importLoading}>
                  {importLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Download className="mr-2 h-4 w-4" /> Import Selected Files
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="mr-2 h-4 w-4" /> Save Changes
        </Button>
      </div>
    </form>
  );
}