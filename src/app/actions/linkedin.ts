"use server";

import mongoose from "mongoose";
import LinkedIn from "@/models/LinkedIn";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { parse } from 'csv-parse/sync';

// Ensure DB connection
async function connectToDb() {
  if (mongoose.connection.readyState !== 1) {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI environment variable is not defined");
    }
    await mongoose.connect(process.env.MONGODB_URI);
  }
}

export async function getLinkedInProfile() {
  await connectToDb();
  const profile = await LinkedIn.findOne().lean();
  return profile ? JSON.parse(JSON.stringify(profile)) : null;
}

export async function updateLinkedInProfile(data: any) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    
    // Create new if doesn't exist, else update first found
    await LinkedIn.findOneAndUpdate(
      {}, 
      data, 
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    
    revalidatePath("/admin/linkedin");
    revalidatePath("/linkedin"); 
    return { success: true };
  } catch (error) {
    console.error("Update LinkedIn Profile Error:", error);
    return { error: "Failed to update LinkedIn profile" };
  }
}

export async function fetchLinkedInProfile(urlInput: string) {
  try {
    let url = urlInput.trim();
    if (!url.startsWith("http")) {
      url = `https://${url}`;
    }

    if (!url.includes("linkedin.com/in/")) {
       return { error: "Invalid LinkedIn URL" };
    }

    // Attempt to fetch open graph data with better headers to avoid some blocks
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Upgrade-Insecure-Requests": "1",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Sec-Fetch-User": "?1",
        "Cache-Control": "max-age=0",
      },
      next: { revalidate: 0 } 
    }).catch((err) => {
        console.error("Fetch LinkedIn Error:", err);
        return null;
    });

    if (!response || !response.ok) {
       return {
         success: false,
         message: "Sync blocked by LinkedIn security. Please use the 'Import Data' tab to upload your profile archive instead.",
       };
    }

    const html = await response.text();
    
    // Basic regex for Open Graph tags
    const getMeta = (prop: string) => {
      const match = html.match(new RegExp(`<meta property="${prop}" content="([^"]*)"`));
      return match ? match[1] : "";
    };

    const title = getMeta("og:title"); // Often "Name - Headline | LinkedIn"
    const image = getMeta("og:image");
    const description = getMeta("og:description");
    const urlOg = getMeta("og:url");

    let fullName = "";
    let headline = "";
    
    if (title) {
        // LinkedIn title format: "Name - Headline | LinkedIn"
        const parts = title.split(" - ");
        if (parts.length > 0) fullName = parts[0];
        if (parts.length > 1) {
            headline = parts[1].replace(" | LinkedIn", "");
        }
    }

    return {
      success: true,
      data: {
        fullName,
        headline,
        profileImage: image,
        about: description,
        profileUrl: urlOg || url
      }
    };

  } catch (error) {
    console.error("Fetch LinkedIn Profile Error:", error);
    return { error: "Failed to fetch LinkedIn data" };
  }
}

export async function importLinkedInArchive(formData: FormData) {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };

  try {
    await connectToDb();
    const experienceFile = formData.get("experience") as File;
    const educationFile = formData.get("education") as File;
    const skillsFile = formData.get("skills") as File;

    const updateData: any = {};

    if (experienceFile && experienceFile.size > 0) {
        const text = await experienceFile.text();
        
        try {
            const records = parse(text, {
                columns: true,
                skip_empty_lines: true,
                trim: true,
                relax_quotes: true,
                skip_records_with_error: true
            });

            const mappedExperience = records.map((record: any) => {
                 // Try different header variations
                 const title = record['Title'] || record['Job Title'];
                 const company = record['Company Name'] || record['Company'];
                 const location = record['Location'];
                 const start = record['Started On'] || record['Start Date'];
                 const end = record['Finished On'] || record['End Date'];
                 const desc = record['Description'];

                 if (!title && !company) return null;

                 return {
                     title,
                     company,
                     location,
                     startDate: start,
                     endDate: end,
                     isCurrent: !end || end.toLowerCase() === 'present', // Basic logic
                     description: desc
                 };
            }).filter(Boolean);

            if (mappedExperience.length > 0) {
                updateData.experience = mappedExperience;
            }
        } catch (e) {
            console.error("Error parsing experience CSV", e);
        }
    }

    if (educationFile && educationFile.size > 0) {
         const text = await educationFile.text();
         try {
             const records = parse(text, {
                columns: true,
                skip_empty_lines: true,
                trim: true,
                relax_quotes: true,
                skip_records_with_error: true
            });

            const mappedEducation = records.map((record: any) => {
                 const school = record['School Name'] || record['School'];
                 const degree = record['Degree Name'] || record['Degree'];
                 const start = record['Start Date'];
                 const end = record['End Date'];
                 
                 if (!school) return null;

                 return {
                     school,
                     degree,
                     fieldOfStudy: "", 
                     startDate: start,
                     endDate: end,
                 };
            }).filter(Boolean);

            if (mappedEducation.length > 0) {
                updateData.education = mappedEducation;
            }
         } catch (e) {
             console.error("Error parsing education CSV", e);
         }
    }
    
    if (skillsFile && skillsFile.size > 0) {
        const text = await skillsFile.text();
        try {
            const records = parse(text, {
                columns: true,
                skip_empty_lines: true,
                trim: true,
                relax_quotes: true,
                skip_records_with_error: true
            });
            const mappedSkills = records.map((r: any) => r['Name'] || r['Skill Name']).filter(Boolean);
            
            if (mappedSkills.length > 0) {
                updateData.skills = mappedSkills;
            }
        } catch (e) {
            console.error("Error parsing skills CSV", e);
        }
    }

    if (Object.keys(updateData).length > 0) {
        // We use findOneAndUpdate with upsert to create or update the single profile document
        // Using $set to merge with existing fields if any, but array fields will be overwritten by new content
        // unless we want to append. For "Sync/Import" usually replacement is expected or at least we set the arrays.
        
        // Let's set the arrays directly.
        await LinkedIn.findOneAndUpdate(
            {}, 
            { $set: updateData }, 
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        revalidatePath("/admin/linkedin");
        return { 
            success: true, 
            imported: {
                experience: updateData.experience?.length || 0,
                education: updateData.education?.length || 0,
                skills: updateData.skills?.length || 0
            } 
        };
    }

    return { error: "No valid data found in uploaded files." };

  } catch (error) {
    console.error("Import LinkedIn Archive Error:", error);
    return { error: "Failed to import LinkedIn archive" };
  }
}