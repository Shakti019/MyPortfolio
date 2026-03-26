import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Briefcase, GraduationCap, Link as LinkIcon } from "lucide-react";
import Link from "next/link";

interface Experience {
  _id?: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

interface Education {
  _id?: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
}

interface LinkedInProfile {
  _id?: string;
  fullName: string;
  headline: string;
  location: string;
  about: string;
  profileImage: string;
  coverImage: string;
  profileUrl: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
}

export default function LinkedInPreview({ profile }: { profile: Partial<LinkedInProfile> }) {
  if (!profile) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No profile data available.
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl space-y-4 rounded-lg border bg-card text-card-foreground shadow-sm">
      {/* Header Section */}
      <div className="relative mb-16">
        <div className="h-32 w-full overflow-hidden rounded-t-lg bg-muted">
          {profile.coverImage ? (
            <img
              src={profile.coverImage}
              alt="Cover"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-r from-blue-300 to-blue-600" />
          )}
        </div>
        <div className="absolute -bottom-12 left-6">
          <Avatar className="h-24 w-24 border-4 border-background">
            <AvatarImage src={profile.profileImage} alt={profile.fullName} />
            <AvatarFallback>{profile.fullName?.charAt(0) || "U"}</AvatarFallback>
          </Avatar>
        </div>
      </div>

      <div className="px-6 pb-6 pt-0">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-2xl font-bold">{profile.fullName}</h1>
                <p className="text-lg text-muted-foreground">{profile.headline}</p>
            </div>
             {profile.profileUrl && (
                <Link href={profile.profileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                    <LinkIcon className="w-4 h-4"/> LinkedIn
                </Link>
            )}
        </div>
        
        <div className="mt-2 flex items-center text-sm text-muted-foreground">
          <MapPin className="mr-1 h-4 w-4" />
          {profile.location}
        </div>

        {/* About Section */}
        {profile.about && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold">About</h2>
            <p className="mt-2 text-sm whitespace-pre-line">{profile.about}</p>
          </div>
        )}

        {/* Experience Section */}
        {profile.experience && profile.experience.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold">Experience</h2>
            <div className="mt-4 space-y-4">
              {profile.experience.map((exp, index) => (
                <div key={index} className="flex gap-4">
                  <div className="mt-1">
                    <Briefcase className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{exp.title}</h3>
                    <p className="text-sm">{exp.company}</p>
                    <p className="text-xs text-muted-foreground">
                      {exp.startDate} - {exp.isCurrent ? "Present" : exp.endDate} · {exp.location}
                    </p>
                    {exp.description && <p className="mt-1 text-sm">{exp.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education Section */}
        {profile.education && profile.education.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold">Education</h2>
            <div className="mt-4 space-y-4">
              {profile.education.map((edu, index) => (
                <div key={index} className="flex gap-4">
                  <div className="mt-1">
                    <GraduationCap className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{edu.school}</h3>
                    <p className="text-sm">
                      {edu.degree}, {edu.fieldOfStudy}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {edu.startDate} - {edu.endDate}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills Section */}
        {profile.skills && profile.skills.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold">Skills</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {profile.skills.map((skill, index) => (
                <Badge key={index} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}