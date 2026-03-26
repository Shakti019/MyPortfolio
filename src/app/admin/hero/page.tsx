
import HeroForm from "@/components/admin/HeroForm";
import { getPageContent } from "@/app/actions/portfolio";

export default async function HeroPage() {
  const content = await getPageContent();

  if (!content) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Hero Section</h1>
      </div>
      <HeroForm initialData={content.hero || {}} />
    </div>
  );
}

