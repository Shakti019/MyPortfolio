"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import { OTP } from "@/models/OTP";
import clientPromise from "@/lib/mongodb";
import mongoose from "mongoose";
import { auth } from "@/auth";

const resend = new Resend(process.env.RESEND_API_KEY);

async function connectToDb() {
  if (mongoose.connection.readyState !== 1) {
    // clientPromise handles the connection, but for Mongoose models we ensure connection
    // We can reuse the URI from env
    await mongoose.connect(process.env.MONGODB_URI as string);
  }
}

export async function generateAndSendOtp() {
  const session = await auth();
  
  if (!session?.user?.email) {
    return { error: "User not authenticated" };
  }

  const email = session.user.email;
  // Limit to whitelist
  if (email !== "kshaktisingh111@gmail.com") {
    return { error: "Unauthorized email" };
  }

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

  try {
    await connectToDb();
    
    // Store in DB - upsert
    await OTP.findOneAndUpdate(
      { email },
      { code: otpCode },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Send via Resend
    await resend.emails.send({
      from: 'onboarding@resend.dev', // Use your verified domain or resend default
      to: email,
      subject: 'Your Admin Verification Code',
      html: `<p>Your verification code is: <strong>${otpCode}</strong></p><p>This code expires in 5 minutes.</p>`
    });

    return { success: true };
  } catch (error) {
    console.error("OTP Error:", error);
    return { error: "Failed to send OTP" };
  }
}

export async function verifyOtp(formData: FormData) {
  const otpInput = (formData.get("otp") as string)?.trim();
  const session = await auth();
  
  console.log("Verifying OTP:", { 
    email: session?.user?.email, 
    otpInput, 
    method: "formData" 
  });

  if (!session?.user?.email) {
    return { error: "Unauthorized" };
  }

  try {
    await connectToDb();
    const record = await OTP.findOne({ email: session.user.email });
    
    console.log("DB Record found:", { 
      email: session.user.email, 
      hasRecord: !!record, 
      recordCodeLength: record?.code?.length,
      recordCodeLastDigit: record?.code?.slice(-1), 
      inputCodeLastDigit: otpInput?.slice(-1) 
    });

    if (record && record.code === otpInput) {
      // Success
      await OTP.deleteOne({ email: session.user.email }); // Consumed
      
      const cookieStore = await cookies();
      cookieStore.set("admin_2fa_verified", "true", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 3600,
        path: "/",
      });
      console.log("OTP Verified successfully");
      redirect("/admin");
    } else {
      console.log("OTP Mismatch or Expired");
      return { error: "Invalid or expired OTP" };
    }
  } catch (error) {
     if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) {
        throw error;
     }
     console.error("Verification Error:", error);
     return { error: "Verification failed" };
  }
}

export async function clearOtp() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_2fa_verified");
  redirect("/auth/otp");
}

