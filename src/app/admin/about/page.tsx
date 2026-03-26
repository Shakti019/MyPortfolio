
import AboutForm from "@/components/admin/AboutForm";
import { getPageContent } from "@/app/actions/portfolio";

export default async function AboutPage() {
  const content = await getPageContent();
  if (!content) return <div>Loading...</div>;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-8">Edit About Section</h1>
      <AboutForm initialData={content.about || {}} />
    </div>
  );
}

