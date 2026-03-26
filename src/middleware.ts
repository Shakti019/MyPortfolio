import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isOtpVerified = req.cookies.get("admin_2fa_verified");
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  // Protect Admin route
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/api/auth/signin", req.url));
    }

    if (req.auth?.user?.email !== "kshaktisingh111@gmail.com") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (!isOtpVerified) {
      return NextResponse.redirect(new URL("/auth/otp", req.url));
    }
  }

  // Prevent accessing OTP page if already verified or not logged in
  if (pathname === "/auth/otp") {
    if (!isLoggedIn) {
       return NextResponse.redirect(new URL("/api/auth/signin", req.url));
    }
    if (isOtpVerified) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/auth/otp"],
};

