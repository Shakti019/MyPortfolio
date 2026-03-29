"use server";

import { PageContent } from "@/models/PageContent";
import { Skill } from "@/models/Skill";
import { Experience } from "@/models/Experience";
import { Education } from "@/models/Education";
import Project from "@/models/Project";
import { ThemeConfig } from "@/models/ThemeConfig";
import { Research } from "@/models/Research";
import Achievement from "@/models/Achievement";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";

// Ensure DB connection
async function connectToDb() {
  if (mongoose.connection.readyState !== 1) {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI environment variable is not defined");
    }
    await mongoose.connect(process.env.MONGODB_URI);
  }
}

// ---------------- Theme Configuration ----------------
export async function getThemeConfig() {
  await connectToDb();
  let theme = await ThemeConfig.findOne().lean();
  
  if (!theme) {
    // Return default theme matching shadcn's default variables broadly (Zinc)
    return {
      primaryColor: "#0f172a", 
      secondaryColor: "#f1f5f9",
      accentColor: "#f1f5f9",
      backgroundColor: "#ffffff",
      textColor: "#0f172a", 
      radius: "0.5rem",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    };
  }
  return JSON.parse(JSON.stringify(theme));
}

export async function updateThemeConfig(data: any) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    const theme = await ThemeConfig.findOneAndUpdate({}, data, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });
    revalidatePath("/");
    revalidatePath("/admin/design"); // Specific revalidate
    return { success: true, theme: JSON.parse(JSON.stringify(theme)) };
  } catch (error) {
    console.error("Theme Update Error:", error);
    return { error: "Failed to update theme" };
  }
}

// ---------------- Page Content (Hero, About, Contact) ----------------

export async function getPageContent() {
  await connectToDb();
  const content = await PageContent.findOne().lean();
  if (!content) {
    // Return default empty structure if not found
    return {
      hero: { title: "", subtitle: "", description: "" },
      about: { title: "", content: "" },
      contact: { email: "", phone: "", linkedin: "", github: "" }
    };
  }
  return JSON.parse(JSON.stringify(content));
}

export async function updatePageContent(data: any) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    // Update or create new singleton document
    const content = await PageContent.findOneAndUpdate({}, data, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });
    revalidatePath("/");
    return { success: true, data: JSON.parse(JSON.stringify(content)) };
  } catch (error) {
    return { error: "Failed to update content" };
  }
}

// ---------------- Skills ----------------

export async function getSkills() {
  await connectToDb();
  const skills = await Skill.find().sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(skills));
}

export async function getProjectSkills() {
  await connectToDb();
  const projects = await Project.find({}, 'tags').lean();
  const allTags = new Set<string>();
  
  projects.forEach((proj: any) => {
    if (proj.tags && Array.isArray(proj.tags)) {
      proj.tags.forEach((tag: string) => {
        if (tag && typeof tag === 'string') {
          allTags.add(tag.trim());
        }
      });
    }
  });

  return Array.from(allTags).sort();
}

export async function createSkill(formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  const name = formData.get("name");
  const category = formData.get("category");
  const level = Number(formData.get("level")) || 80;
  const icon = formData.get("icon");
  
  try {
    await connectToDb();
    await Skill.create({ name, category, level, icon });
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return { success: true };
  } catch (error) {
    return { error: "Failed to create skill" };
  }
}

export async function updateSkill(id: string, formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };
  
  const name = formData.get("name");
  const category = formData.get("category");
  const level = Number(formData.get("level")) || 80;
  const icon = formData.get("icon");
  
  try {
    await connectToDb();
    await Skill.findByIdAndUpdate(id, { name, category, level, icon });
    revalidatePath("/");
    revalidatePath("/admin/skills");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update skill" };
  }
}

export async function deleteSkill(id: string) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  await connectToDb();
  await Skill.findByIdAndDelete(id);
  revalidatePath("/");
  return { success: true };
}

// ---------------- Experience ----------------

export async function getExperience() {
  await connectToDb();
  const exp = await Experience.find().sort({ startDate: -1 }).lean();
  return JSON.parse(JSON.stringify(exp));
}

export async function createExperience(formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  const position = formData.get("position");
  const company = formData.get("company");
  const startDate = formData.get("startDate");
  const endDate = formData.get("endDate");
  const description = formData.get("description");

  try {
    await connectToDb();
    await Experience.create({ position, company, startDate, endDate, description });
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Failed to add experience" };
  }
}

export async function updateExperience(id: string, formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };
  
  const position = formData.get("position");
  const company = formData.get("company");
  const startDate = formData.get("startDate");
  const endDate = formData.get("endDate");
  const description = formData.get("description");
  
  try {
    await connectToDb();
    await Experience.findByIdAndUpdate(id, { position, company, startDate, endDate, description });
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update experience" };
  }
}

export async function deleteExperience(id: string) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  await connectToDb();
  await Experience.findByIdAndDelete(id);
  revalidatePath("/");
  return { success: true };
}

// ---------------- Education ----------------

export async function getEducation() {
  await connectToDb();
  const edu = await Education.find().sort({ startDate: -1 }).lean();
  return JSON.parse(JSON.stringify(edu));
}

export async function createEducation(formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  const degree = formData.get("degree");
  const school = formData.get("school");
  const startDate = formData.get("startDate");
  const endDate = formData.get("endDate");

  try {
    await connectToDb();
    await Education.create({ degree, school, startDate, endDate });
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Failed to add education" };
  }
}

export async function updateEducation(id: string, formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };
  
  const degree = formData.get("degree");
  const school = formData.get("school");
  const startDate = formData.get("startDate");
  const endDate = formData.get("endDate");
  
  try {
    await connectToDb();
    await Education.findByIdAndUpdate(id, { degree, school, startDate, endDate });
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update education" };
  }
}

export async function deleteEducation(id: string) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  await connectToDb();
  await Education.findByIdAndDelete(id);
  revalidatePath("/");
  return { success: true };
}

// ---------------- Projects ----------------
// (Re-exporting or updating existing project actions if needed)
export async function getProjects() {
    await connectToDb();
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(projects));
}

export async function createProject(formData: FormData) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    const title = formData.get("title");
    const description = formData.get("description");
    const image = formData.get("image");
    const githubUrl = formData.get("githubUrl");
    const liveUrl = formData.get("liveUrl");
    const tags = (formData.get("tags") as string)?.split(",").map(tag => tag.trim());

    try {
        await connectToDb();
        await Project.create({ title, description, image, githubUrl, liveUrl, tags });
        revalidatePath("/");
        revalidatePath("/admin/projects");
        return { success: true };
    } catch (error) {
        return { error: "Failed to create project" };
    }
}

export async function deleteProject(id: string) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };
    
    await connectToDb();
    await Project.findByIdAndDelete(id);
    revalidatePath("/");
    return { success: true };
}

// ---------------- CV/Resume Management ----------------

export async function getCVs() {
    await connectToDb();
    const { CVs } = await import("@/models/CV");
    const cvs = await CVs.find().sort({ uploadedAt: -1 }).lean();
    return JSON.parse(JSON.stringify(cvs));
}

export async function createCV(title: string, url: string, fileSize?: number) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };
    
    try {
        await connectToDb();
        const { CVs } = await import("@/models/CV");
        const cv = await CVs.create({ title, url, fileSize });
        
        // Automatically update About section with the CV URL
        let pageContent = await PageContent.findOne();
        if (!pageContent) {
            pageContent = await PageContent.create({
                about: { resumeUrl: url }
            });
        } else {
            pageContent.about.resumeUrl = url;
            await pageContent.save();
        }
        
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true, cv: JSON.parse(JSON.stringify(cv)) };
    } catch (error) {
        console.error("CV Creation Error:", error);
        return { error: "Failed to upload CV" };
    }
}

export async function deleteCV(id: string) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };
    
    try {
        await connectToDb();
        const { CVs } = await import("@/models/CV");
        await CVs.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete CV" };
    }
}

// ---------------- Research & Innovation ----------------

export async function getResearch() {
    await connectToDb();
    const research = await Research.find({ isVisible: true }).sort({ publicationDate: -1 }).lean();
    return JSON.parse(JSON.stringify(research));
}

export async function getAllResearch() {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };
    
    await connectToDb();
    const research = await Research.find().sort({ publicationDate: -1 }).lean();
    return JSON.parse(JSON.stringify(research));
}

export async function createResearch(formData: FormData) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    const title = formData.get("title");
    const abstract = formData.get("abstract");
    const documentUrl = formData.get("documentUrl");
    const link = formData.get("link");
    const type = formData.get("type") || "research_paper";
    const publicationDate = formData.get("publicationDate");
    const isVisible = formData.get("isVisible") !== "false";

    // Validate required fields
    if (!title || !abstract) {
      return { error: "Title and abstract are required" };
    }

    try {
        await connectToDb();
        const research = await Research.create({
            title,
            abstract,
            documentUrl: documentUrl || null,
            link: link || null,
            type,
            publicationDate: (typeof publicationDate === 'string') ? new Date(publicationDate) : null,
            isVisible
        });
        
        // Revalidate multiple paths to ensure cache is cleared
        revalidatePath("/", "layout");
        revalidatePath("/admin", "layout");
        revalidatePath("/research", "page");
        revalidatePath("/api/research");
        
        return { success: true, research: JSON.parse(JSON.stringify(research)) };
    } catch (error) {
        console.error("Research Creation Error:", error);
        return { error: "Failed to create research entry. Please check all fields and try again." };
    }
}

export async function updateResearch(id: string, formData: FormData) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    const title = formData.get("title");
    const abstract = formData.get("abstract");
    const documentUrl = formData.get("documentUrl");
    const link = formData.get("link");
    const type = formData.get("type");
    const publicationDate = formData.get("publicationDate");
    const isVisible = formData.get("isVisible") === "true";

    try {
        await connectToDb();
        await Research.findByIdAndUpdate(id, {
            title,
            abstract,
            documentUrl,
            link,
            type,
            publicationDate,
            isVisible,
            updatedAt: new Date()
        });
        revalidatePath("/");
        revalidatePath("/admin");
        revalidatePath("/research");
        revalidatePath("/api/research");
        return { success: true };
    } catch (error) {
        console.error("Research Update Error:", error);
        return { error: "Failed to update research entry" };
    }
}

export async function deleteResearch(id: string) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    try {
        await connectToDb();
        await Research.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        revalidatePath("/research");
        revalidatePath("/api/research");
        return { success: true };
    } catch (error) {
        console.error("Research Delete Error:", error);
        return { error: "Failed to delete research entry" };
    }
}

// ============ ACHIEVEMENT SECTION ============

export async function getAchievements() {
    await connectToDb();
    const achievements = await Achievement.find({ isVisible: true }).sort({ date: -1 }).lean();
    return JSON.parse(JSON.stringify(achievements));
}

export async function getAllAchievements() {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };
    
    await connectToDb();
    const achievements = await Achievement.find().sort({ date: -1 }).lean();
    return JSON.parse(JSON.stringify(achievements));
}

export async function createAchievement(formData: FormData) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    const title = formData.get("title");
    const description = formData.get("description");
    const image = formData.get("image");
    const category = formData.get("category");
    const date = formData.get("date");
    const credentialUrl = formData.get("credentialUrl");

    try {
        await connectToDb();
        const achievement = await Achievement.create({
            title,
            description,
            image,
            category,
            date,
            credentialUrl,
            isVisible: true
        });
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true, achievement: JSON.parse(JSON.stringify(achievement)) };
    } catch (error) {
        console.error("Achievement Creation Error:", error);
        return { error: "Failed to create achievement" };
    }
}

export async function updateAchievement(id: string, formData: FormData) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    const title = formData.get("title");
    const description = formData.get("description");
    const image = formData.get("image");
    const category = formData.get("category");
    const date = formData.get("date");
    const credentialUrl = formData.get("credentialUrl");
    const isVisible = formData.get("isVisible") === "true";

    try {
        await connectToDb();
        await Achievement.findByIdAndUpdate(id, {
            title,
            description,
            image,
            category,
            date,
            credentialUrl,
            isVisible,
            updatedAt: new Date()
        });
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Achievement Update Error:", error);
        return { error: "Failed to update achievement" };
    }
}

export async function deleteAchievement(id: string) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    try {
        await connectToDb();
        await Achievement.findByIdAndDelete(id);
        revalidatePath("/");
        revalidatePath("/admin");
        return { success: true };
    } catch (error) {
        console.error("Achievement Delete Error:", error);
        return { error: "Failed to delete achievement" };
    }
}
