import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getProjects as getProjectsAction } from '@/app/actions/projects';
import { getSkills, getExperience, getEducation, getProjectSkills, getPageContent, getCVs } from '@/app/actions/portfolio';
import { getLinkedInProfile } from '@/app/actions/linkedin';
import { FolderKanban, Settings } from "lucide-react";
import  SkillManager from "@/components/admin/SkillManager";
import ProfileHeaderEditor from "@/components/admin/ProfileHeaderEditor";
import ExperienceManager from "@/components/admin/ExperienceManager";
import EducationManager from "@/components/admin/EducationManager";
import AboutForm from "@/components/admin/AboutForm";
import CVManager from "@/components/admin/CVManager";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [projects, skills, experience, education, projectSkills, profile, pageContent, cvs] = await Promise.all([
    getProjectsAction(true),
    getSkills(),
    getExperience(),
    getEducation(),
    getProjectSkills(),
    getLinkedInProfile(),
    getPageContent(),
    getCVs(),
  ]);

  return (
    <div className="flex-1 space-y-8 p-4 md:p-8">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
        </div>
        <p className="text-muted-foreground text-lg">Manage all aspects of your portfolio in one place.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Skills
            </CardTitle>
            <span className="text-2xl font-bold text-primary">{skills.length}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Proficiency levels set
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Experience
            </CardTitle>
            <span className="text-2xl font-bold text-primary">{experience.length}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Position history
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Education
            </CardTitle>
            <span className="text-2xl font-bold text-primary">{education.length}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Degrees & certifications
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              CV/Resume
            </CardTitle>
            <span className="text-2xl font-bold text-primary">{cvs.length}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Documents uploaded
            </p>
          </CardContent>
        </Card>

        <Link href="/admin/projects">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Projects
              </CardTitle>
              <span className="text-2xl font-bold text-primary">{projects.length}</span>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Manage in sidebar →
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Main Content - Sections */}
      <div className="space-y-8">
        
        {/* Profile Section */}
        <div>
          <ProfileHeaderEditor initialData={profile} />
        </div>

        <hr className="border-muted" />

        {/* Skills Section */}
        <div>
          <SkillManager skills={skills} recommendedSkills={projectSkills} />
        </div>

        <hr className="border-muted" />

        {/* Experience Section */}
        <div>
          <ExperienceManager experience={experience} />
        </div>

        <hr className="border-muted" />

        {/* Education Section */}
        <div>
          <EducationManager education={education} />
        </div>

        <hr className="border-muted" />

        {/* CV/Resume Section */}
        <div>
          <CVManager cvs={cvs} />
        </div>

        <hr className="border-muted" />

        {/* About Section */}
        <div>
          <AboutForm initialData={pageContent?.about || {}} />
        </div>

      </div>
    </div>
  )
}
