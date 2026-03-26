"use server";

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImage(formData: FormData) {
  const file = formData.get('file') as File;
  
  if (!file) {
    return { success: false, error: 'No file provided' };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new Promise<{ success: boolean; url?: string; error?: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { 
          folder: "portfolio_assets",
          resource_type: "auto" 
        }, 
        (error, result) => {
          if (error) {
            console.error("Cloudinary Upload Error:", error);
            resolve({ success: false, error: error.message });
          } else {
            resolve({ success: true, url: result?.secure_url });
          }
        }
      ).end(buffer);
    });

  } catch (error) {
    console.error("Upload Error:", error);
    return { success: false, error: 'Failed to upload image' };
  }
}

export async function uploadCV(formData: FormData) {
  const file = formData.get('file') as File;
  
  if (!file) {
    return { success: false, error: 'No file provided' };
  }

  // Validate file type
  if (!file.type.includes('pdf')) {
    return { success: false, error: 'Only PDF files are allowed' };
  }

  // Validate file size (10MB max)
  if (file.size > 10 * 1024 * 1024) {
    return { success: false, error: 'File size must be less than 10MB' };
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new Promise<{ success: boolean; url?: string; fileSize?: number; error?: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { 
          folder: "portfolio_cvs",
          resource_type: "auto"
        }, 
        (error, result) => {
          if (error) {
            console.error("Cloudinary CV Upload Error:", error);
            resolve({ success: false, error: error.message });
          } else {
            // Return the secure URL directly without any transformation
            const cvUrl = result?.secure_url || '';
            console.log('CV uploaded successfully:', { title: file.name, url: cvUrl, size: file.size });
            resolve({ 
              success: true, 
              url: cvUrl,
              fileSize: file.size 
            });
          }
        }
      ).end(buffer);
    });

  } catch (error) {
    console.error("CV Upload Error:", error);
    return { success: false, error: 'Failed to upload CV' };
  }
}