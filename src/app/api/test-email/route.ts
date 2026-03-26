import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: NextRequest) {
  console.log("🧪 Testing Resend Email API...");
  
  // Test 1: Check if API key exists
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json(
      { 
        success: false, 
        error: "❌ RESEND_API_KEY is missing in environment variables" 
      },
      { status: 500 }
    );
  }
  
  console.log("✅ RESEND_API_KEY found");
  
  // Test 2: Check if from email is configured
  const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
  const adminEmail = process.env.ADMIN_EMAIL || "admin@portfolio.com";
  
  console.log(`From: ${fromEmail}`);
  console.log(`To: ${adminEmail}`);
  
  try {
    // Test 3: Send a test email
    console.log("🚀 Attempting to send test email...");
    const result = await resend.emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: "🧪 Test Email from Portfolio",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f0f0f0;">
          <h1>✅ Test Email Successful</h1>
          <p>This is a test email from your portfolio contact form.</p>
          <p><strong>From:</strong> ${fromEmail}</p>
          <p><strong>To:</strong> ${adminEmail}</p>
          <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
        </div>
      `,
    });
    
    console.log("✅ Email sent successfully:", result);
    
    return NextResponse.json(
      {
        success: true,
        message: "✅ Test email sent successfully!",
        details: {
          from: fromEmail,
          to: adminEmail,
          apiKeyLength: process.env.RESEND_API_KEY?.length,
          timestamp: new Date().toISOString(),
          resendResponse: result,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ Email test failed:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send test email",
        details: {
          from: fromEmail,
          to: adminEmail,
          apiKeyLength: process.env.RESEND_API_KEY?.length,
          errorMessage: error instanceof Error ? error.message : String(error),
        },
      },
      { status: 500 }
    );
  }
}
