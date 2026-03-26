
import ExperienceManager from "@/components/admin/ExperienceManager";
import { getExperience } from "@/app/actions/portfolio";

export const dynamic = 'force-dynamic';

export default async function ExperiencePage() {
  const experience = await getExperience();

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Experience</h1>
      </div>
      <ExperienceManager experience={experience} />
    </div>
  );
}

