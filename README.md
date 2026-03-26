# Dynamic Portfolio with Admin Panel

A modern, fully dynamic portfolio website built with Next.js 15+, React 19, MongoDB, and Tailwind CSS.
Featuring a secure Admin Dashboard protected by NextAuth (Google OAuth + OTP Verification).

## Features

- **Public Features:**
  - Hero Section (Title, Subtitle, Description)
  - About Me (Rich Text)
  - Skills List (with proficiency bars)
  - Experience Timeline
  - Education History
  - Projects Showcase
  - Contact Information
  - Fully Responsive Design

- **Admin Dashboard:**
  - Secure Login (Google OAuth + Email Allowlist).
  - OTP Verification via Email (using Resend).
  - **Dynamic CMS**: Edit *everything* without touching code.
  - CRUD Interfaces for Skills, Experience, Education, Projects, and Page Content.
  - Instant updates via Next.js Server Actions and `revalidatePath`.

## Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Shadcn UI
- **Database**: MongoDB (Mongoose Models)
- **Auth**: NextAuth.js v5 (Beta)
- **Email**: Resend SDK

## Getting Started

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables in `.env.local`:
   ```env
   MONGODB_URI=...
   AUTH_SECRET=...
   AUTH_GOOGLE_ID=...
   AUTH_GOOGLE_SECRET=...
   RESEND_API_KEY=...
   ADMIN_EMAIL=...
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000).
6. Go to `/admin` to log in and manage content.

## Project Structure

- `src/app/page.tsx`: Main public page (server component fetching data).
- `src/app/admin/page.tsx`: Admin dashboard container.
- `src/components/admin/*.tsx`: CMS forms and lists.
- `src/app/actions/portfolio.ts`: Server Actions for CRUD operations.
- `src/models/*.ts`: Mongoose schemas.
- `src/auth.ts`: Authentication configuration.

## Deployment

Deploy easily on Vercel or any Node.js hosting platform. Ensure environment variables are set.



About
Skills
Experience
Education
Projects
LinkedIn
Contact