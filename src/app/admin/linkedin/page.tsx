import { getLinkedInProfile } from "@/app/actions/linkedin";
import LinkedInForm from "@/components/admin/LinkedInForm";
import LinkedInPreview from "@/components/admin/LinkedInPreview";

export const dynamic = "force-dynamic";

export default async function LinkedInPage() {
  const profile = await getLinkedInProfile();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">LinkedIn Profile Management</h3>
        <p className="text-sm text-muted-foreground">
          Update and preview your LinkedIn profile information.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Edit Profile</h2>
          <LinkedInForm initialData={profile || {}} />
        </div>
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Preview</h2>
          <LinkedInPreview profile={profile || {}} />
        </div>
      </div>
    </div>
  );
}