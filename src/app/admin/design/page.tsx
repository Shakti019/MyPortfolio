
import ThemeEditor from "@/components/admin/ThemeEditor";
import { getThemeConfig } from "@/app/actions/portfolio";

export const dynamic = 'force-dynamic';

export default async function DesignPage() {
  // Fetch Theme Config
  const theme = await getThemeConfig();

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Global Design</h1>
      </div>
      <ThemeEditor />
    </div>
  );
}
