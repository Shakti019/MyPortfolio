import AchievementManager from "@/components/admin/AchievementManager";
import { getAllAchievements } from "@/app/actions/portfolio";

export const dynamic = 'force-dynamic';

export default async function AchievementsPage() {
  const achievements = await getAllAchievements();

  if (achievements.error) {
    return <div className="text-red-500">Error loading achievements: {achievements.error}</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Achievements</h1>
        <p className="text-white/60 text-sm">Manage awards, certifications, and recognitions</p>
      </div>
      <AchievementManager initialAchievements={achievements || []} />
    </div>
  );
}
