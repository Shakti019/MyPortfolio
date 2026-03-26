"use server";

import mongoose from "mongoose";
import Project from "@/models/Project";
import { revalidatePath } from "next/cache"; 
import { v2 as cloudinary } from "cloudinary";
import { auth } from "@/auth";

// ---- Cloudinary Setup ----
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function connectToDb() {
  if (mongoose.connection.readyState !== 1) {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing");
    await mongoose.connect(process.env.MONGODB_URI);
  }
}

// ---- Types ----
interface ProjectData {
  title: string;
  description: string;
  image?: string;
  githubUrl?: string;
  liveUrl?: string;
  tags: string[];
  isVisible?: boolean;
  startDate?: string;
  endDate?: string; 
  isCurrentlyWorking?: boolean;
}

// ---- CRUD Actions ----

// Get all projects (admin view includes hidden)
export async function getProjects(isAdmin = false) {
  try {
    await connectToDb();
    const query = isAdmin ? {} : { isVisible: true };
    const projects = await Project.find(query).sort({ startDate: -1, createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(projects));
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }
}

export async function getProjectById(id: string) {
  try {
    await connectToDb();
    const project = await Project.findById(id).lean();
    if (!project) return null;
    return JSON.parse(JSON.stringify(project));
  } catch (error) {
    console.error(`Failed to fetch project with id ${id}:`, error);
    return null;
  }
}

export async function createProject(formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    
    // Manual Extraction
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const githubUrl = formData.get("githubUrl") as string;
    const liveUrl = formData.get("liveUrl") as string;
    const tags = (formData.get("tags") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [];
    const isVisible = formData.get("isVisible") === "true";
    const startDate = formData.get("startDate") ? new Date(formData.get("startDate") as string) : undefined;
    const endDate = formData.get("endDate") ? new Date(formData.get("endDate") as string) : undefined;
    const readme = formData.get("readme") as string;
    let fileStructure = [];
    try {
        const fsString = formData.get("fileStructure") as string;
        if (fsString) fileStructure = JSON.parse(fsString);
    } catch (e) {
        console.error("Failed to parse fileStructure", e);
    }
    
    // Image Upload
    let imageUrl = "";
    const imageFile = formData.get("image") as File;
    if (imageFile && imageFile.size > 0) {
      imageUrl = await uploadToCloudinary(imageFile);
    }

    const newProject = await Project.create({
      title,
      description,
      image: imageUrl,
      githubUrl,
      liveUrl,
      tags,
      isVisible,
      startDate,
      endDate,
      readme,
      fileStructure
    });

    revalidatePath("/admin/projects");
    revalidatePath("/"); // Update home page as well
    return { success: true, project: JSON.parse(JSON.stringify(newProject)) };

  } catch (error) {
    console.error("Create Project Error:", error);
    return { error: "Failed to create project" };
  }
}

export async function updateProject(id: string, formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    
    const updateData: any = {
      title: formData.get("title"),
      description: formData.get("description"),
      githubUrl: formData.get("githubUrl"),
      liveUrl: formData.get("liveUrl"),
      tags: (formData.get("tags") as string)?.split(",").map(t => t.trim()).filter(Boolean),
      isVisible: formData.get("isVisible") === "true",
    };

    if (formData.get("readme") !== null) updateData.readme = formData.get("readme") as string;
    if (formData.get("fileStructure")) {
        try {
            updateData.fileStructure = JSON.parse(formData.get("fileStructure") as string);
        } catch(e) {
             console.error("Failed to parse fileStructure in update", e);
        }
    }

    if (formData.get("startDate")) updateData.startDate = new Date(formData.get("startDate") as string);
    if (formData.get("endDate")) updateData.endDate = new Date(formData.get("endDate") as string);

    // Image Upload (only update if provided)
    const imageFile = formData.get("image") as File;
    if (imageFile && imageFile.size > 0) {
      updateData.image = await uploadToCloudinary(imageFile);
    }

    await Project.findByIdAndUpdate(id, updateData);
    revalidatePath("/admin/projects");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Update Project Error:", error);
    return { error: "Failed to update project" };
  }
}

export async function deleteProject(id: string) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    await Project.findByIdAndDelete(id);
    revalidatePath("/admin/projects");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete project" };
  }
}

export async function toggleProjectVisibility(id: string, isVisible: boolean) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };
  
  try {
    await connectToDb();
    await Project.findByIdAndUpdate(id, { isVisible });
    revalidatePath("/admin/projects");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Failed to update visibility" };
  }
}

// ---- GitHub Integration ----

export async function fetchFileContent(url: string) {
  try {
    // Validate that the URL is a GitHub API URL to prevent SSRF/token leakage
    if (!url.startsWith("https://api.github.com/")) {
      return "Error: Invalid file source.";
    }

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
    };
    if (process.env.GITHUB_TOKEN) {
      headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
    }

    const res = await fetch(url, { headers, cache: 'no-store' });
    if (!res.ok) throw new Error("Failed to fetch file content");
    
    const data = await res.json();
    if (data.content && data.encoding === 'base64') {
      return Buffer.from(data.content, "base64").toString("utf-8");
    }
    // If it's pure raw content or different encoding
    return ""; 
  } catch (error) {
    console.error("Error fetching file content:", error);
    return "Error loading content.";
  }
}

export async function fetchRepoDetails(owner: string, repo: string) {
    try {
        const headers: Record<string, string> = {
            'Accept': 'application/vnd.github.v3+json',
        };
        // Use token if available to avoid rate limits
        if (process.env.GITHUB_TOKEN) {
            headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
        }
        
        // 1. Get default branch
        const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers, cache: 'no-store' });
        
        if (!repoRes.ok) {
            throw new Error(`Failed to fetch repo info: ${repoRes.status} ${repoRes.statusText}`);
        }

        const repoData = await repoRes.json();
        const defaultBranch = repoData.default_branch || 'main';

        // 2. Parallel fetch for readme and recursive tree
        const [readmeRes, treeRes] = await Promise.all([
            fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers, cache: 'no-store' }),
            fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`, { headers, cache: 'no-store' })
        ]);

        let readme = "";
        if (readmeRes.ok) {
            const readmeData = await readmeRes.json();
            // content is usually base64 encoded
            if (readmeData.content && readmeData.encoding === 'base64') {
                readme = Buffer.from(readmeData.content, 'base64').toString('utf-8');
            }
        }

        let fileStructure = [];
        if (treeRes.ok) {
            const treeData = await treeRes.json();

            if (treeData.truncated) {
                console.warn(`Repo tree truncated for ${owner}/${repo}`);
            }

            if (treeData.tree && Array.isArray(treeData.tree)) {
                 // Optimization: Only keep needed fields to reduce payload size
                 fileStructure = treeData.tree
                    .filter((item: any) => item.type === 'blob' || item.type === 'tree')
                    .map((item: any) => ({
                        path: item.path,
                        type: item.type, // 'blob' or 'tree'
                        url: item.url
                    }));
            }
        }
        
        return { readme, fileStructure };

    } catch (error) {
        console.error("Error fetching repo details:", error);
        return { readme: "", fileStructure: [] };
    }
}

export async function syncProjectData(id: string) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    try {
        await connectToDb();
        const project = await Project.findById(id);
        
        if (!project || !project.githubUrl) {
            return { error: "Project not found or missing GitHub URL" };
        }

        // Extract owner and repo from URL
        // stored as https://github.com/owner/repo
        const match = project.githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
        if (!match) {
            return { error: "Invalid GitHub URL format" };
        }

        const owner = match[1];
        const repo = match[2].replace(/\.git$/, ""); // remove .git if present

        const { readme, fileStructure } = await fetchRepoDetails(owner, repo);
        
        // Update project
        project.readme = readme;
        project.fileStructure = fileStructure;
        project.updatedAt = new Date();
        
        await project.save();
        
        revalidatePath("/admin/projects");
        revalidatePath("/");
        
        return { success: true };
    } catch (error) {
        console.error("Sync Project Error:", error);
        return { error: "Failed to sync project" };
    }
}

export async function fetchGitHubRepos(username: string) {
    const session = await auth();
    if (!session) return { error: "Unauthorized" };

    try {
        const headers: HeadersInit = {};
        if (process.env.GITHUB_TOKEN) {
            headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
        }
        
        // Use /user/repos for authenticated requests (includes private repos)
        // Use /users/{username}/repos for public repos only
        const endpoint = process.env.GITHUB_TOKEN 
            ? `https://api.github.com/user/repos?sort=updated&per_page=100&affiliation=owner`
            : `https://api.github.com/users/${username}/repos?sort=updated&per_page=100`;
        
        const res = await fetch(endpoint, { headers });
        if (!res.ok) throw new Error(`Failed to fetch repos from GitHub: ${res.status} ${res.statusText}`);
        
        const repos = await res.json();
        
        // Transform to match our Project schema structure for preview
        return repos.map((repo: any) => ({
            githubId: repo.id.toString(),
            title: repo.name,
            description: repo.description || "",
            githubUrl: repo.html_url,
            liveUrl: repo.homepage || "",
            owner: repo.owner.login,
            repoName: repo.name,
            // Provide reasonable defaults
            tags: [repo.language].filter(Boolean),
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            createdAt: repo.created_at,
            updatedAt: repo.updated_at,
        }));
    } catch (error) {
        console.error("GitHub Fetch Error:", error);
        return { error: "Failed to fetch GitHub repos" };
    }
}

// ---- Image Upload Helper ----
async function uploadToCloudinary(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: "portfolio-projects" }, 
      (error, result) => {
        if (error) {
            console.error("Cloudinary Upload Error:", error);
            reject(error);
        } else {
            resolve(result?.secure_url || "");
        }
      }
    ).end(buffer);
  });
}
