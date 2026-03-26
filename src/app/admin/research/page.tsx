import ResearchManager from "@/components/admin/ResearchManager";
import { getAllResearch } from "@/app/actions/portfolio";

export const dynamic = 'force-dynamic';

export default async function ResearchPage() {
  const research = await getAllResearch();

  if (research.error) {
    return <div className="text-red-500">Error loading research: {research.error}</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Research & Innovation</h1>
        <p className="text-white/60 text-sm">Manage research papers and patents</p>
      </div>
      <ResearchManager initialResearch={research || []} />
    </div>
  );
}
