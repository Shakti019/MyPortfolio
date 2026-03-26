"use server";

import mongoose from "mongoose";
import ContactMessage from "@/models/ContactMessage";
import { PageContent } from "@/models/PageContent";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Ensure DB connection
async function connectToDb() {
  if (mongoose.connection.readyState !== 1) {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI environment variable is not defined");
    }
    await mongoose.connect(process.env.MONGODB_URI);
  }
}

export async function submitContactForm(email: string, message: string) {
  try {
    await connectToDb();

    // Validate inputs
    if (!email || !message) {
      return { 
        success: false, 
        error: "Email and message are required" 
      };
    }

    // Basic email validation
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return { 
        success: false, 
        error: "Please enter a valid email address" 
      };
    }

    // Message length validation
    if (message.length < 10) {
      return { 
        success: false, 
        error: "Message must be at least 10 characters" 
      };
    }

    if (message.length > 5000) {
      return { 
        success: false, 
        error: "Message cannot exceed 5000 characters" 
      };
    }

    // Save to database
    const contactMessage = new ContactMessage({
      email,
      message,
      timestamp: new Date(),
      read: false,
    });

    await contactMessage.save();

    // Get admin email from PageContent
    const pageContent = await PageContent.findOne().lean();
    const adminEmail = pageContent?.contact?.email || process.env.ADMIN_EMAIL || "admin@portfolio.com";

    // Send email to admin with contact details
    if (process.env.RESEND_API_KEY) {
      try {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        console.log("📧 Sending admin email to:", adminEmail);
        console.log("From:", process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev");
        
        const adminEmailResult = await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
          to: adminEmail,
          replyTo: email,
          subject: `📧 New Contact Form Submission from ${email}`,
          html: `
            <div style="font-family: 'Space Mono', monospace; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #080808; color: #f0ede8; border: 1px solid rgba(240, 237, 232, 0.1);">
              <div style="margin-bottom: 20px;">
                <h2 style="font-size: 24px; margin: 0; color: #06b6d4;">🔔 Someone Contacted You!</h2>
              </div>
              
              <div style="margin-bottom: 20px; padding: 15px; background-color: rgba(6, 182, 212, 0.1); border-left: 3px solid #06b6d4;">
                <p style="margin: 0 0 10px 0; color: rgba(240, 237, 232, 0.7);">
                  <strong>From:</strong> ${email}
                </p>
                <p style="margin: 0 0 10px 0; color: rgba(240, 237, 232, 0.7);">
                  <strong>Time:</strong> ${new Date().toLocaleString()}
                </p>
                <p style="margin: 0; color: rgba(240, 237, 232, 0.7);">
                  <strong>Status:</strong> <span style="color: #22C55E;">New</span>
                </p>
              </div>

              <div style="margin-bottom: 20px;">
                <h3 style="font-size: 14px; color: rgba(240, 237, 232, 0.7); text-transform: uppercase; letter-spacing: 1px; margin: 0 0 10px 0;">📝 Message:</h3>
                <p style="margin: 0; padding: 15px; background-color: rgba(240, 237, 232, 0.05); border: 1px solid rgba(240, 237, 232, 0.1); white-space: pre-wrap; word-wrap: break-word; color: rgba(240, 237, 232, 0.8); border-radius: 4px;">
                  ${message}
                </p>
              </div>

              <div style="margin: 20px 0; padding: 15px; background-color: rgba(34, 197, 94, 0.1); border-left: 3px solid #22C55E; border-radius: 4px;">
                <p style="margin: 0; color: rgba(240, 237, 232, 0.7);">
                  <strong>💬 Reply to:</strong> <a href="mailto:${email}" style="color: #06b6d4; text-decoration: none;">${email}</a>
                </p>
              </div>

              <div style="margin-top: 30px; text-align: center;">
                <a href="${appUrl}/admin/contact" style="display: inline-block; padding: 12px 24px; background-color: #06b6d4; color: #080808; text-decoration: none; border-radius: 4px; font-weight: bold;">
                  📊 View in Admin Panel
                </a>
              </div>

              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid rgba(240, 237, 232, 0.1); font-size: 12px; color: rgba(240, 237, 232, 0.5);">
                <p style="margin: 0;">All submissions are stored in your <a href="${appUrl}/admin/contact" style="color: #06b6d4; text-decoration: none;">Contact Dashboard</a></p>
              </div>
            </div>
          `,
        });
        console.log("✅ Admin email sent successfully:", adminEmailResult);
      } catch (emailError) {
        console.error("❌ Failed to send admin email:", emailError);
        // Don't fail the request if email sending fails
      }
    } else {
      console.warn("⚠️ RESEND_API_KEY is not set");
    }

    // Send email to visitor confirming receipt
    // NOTE: On Resend free tier, we can only send to verified emails
    // So we skip this and let the admin email handle notifications
    try {
      console.log("Note: Visitor confirmation email skipped (Resend free tier limitation)");
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
    }

    return {
      success: true,
      message: "Your message has been sent successfully!",
    };
  } catch (error) {
    console.error("Contact form error:", error);
    return {
      success: false,
      error: "Failed to send message. Please try again.",
    };
  }
}
