
import SkillManager from "@/components/admin/SkillManager";
import { getSkills, getProjectSkills } from "@/app/actions/portfolio";

export const dynamic = 'force-dynamic';

export default async function SkillsPage() {
  const skills = await getSkills();
  const projectSkills = await getProjectSkills();

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Manage Skills</h1>
      </div>
      <SkillManager skills={skills} recommendedSkills={projectSkills} />
    </div>
  );
}

