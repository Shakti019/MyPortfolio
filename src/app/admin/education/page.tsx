
import EducationManager from "@/components/admin/EducationManager";
import { getEducation } from "@/app/actions/portfolio";

export const dynamic = 'force-dynamic';

export default async function EducationPage() {
  const education = await getEducation();

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Education</h1>
      </div>
      <EducationManager education={education} />
    </div>
  );
}

