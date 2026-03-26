// src/components/admin/Hero.tsx
"use client";

import { useFormStatus } from "react-dom";
import { updatePageContent } from "../../app/actions/portfolio";
import { useState } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`bg-blue-600 text-white px-4 py-2 rounded w-full ${pending ? 'opacity-50' : ''}`}
    >
      {pending ? "Saving..." : "Save Content"}
    </button>
  );
}

export default function ContentTab({ data }: { data: any }) {
  const [success, setSuccess] = useState("");

  async function handleUpdate(formData: FormData) {
    const newData = {
      hero: {
        title: formData.get("heroTitle"),
        subtitle: formData.get("heroSubtitle"),
        description: formData.get("heroDesc"),
      },
      about: {
        title: formData.get("aboutTitle"),
        content: formData.get("aboutContent"),
      },
      contact: {
        email: formData.get("email"),
        linkedin: formData.get("linkedin"),
        github: formData.get("github"),
      }
    };
    
    // We need server action to handle object updates directly or parse FormData
    // Since server actions accept FormData easily for simple key-values, nested objects need care.
    // For simplicity, we'll just call the update function directly with the object constructed here.
    const res = await updatePageContent(newData);
    if(res.success) {
        setSuccess("Content updated!");
        setTimeout(() => setSuccess(""), 3000);
    }
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Edit Site Content</h2>
      {success && <p className="text-green-600 font-medium">{success}</p>}
      
      <form action={handleUpdate} className="space-y-6">
        <div className="bg-white p-6 rounded shadow border">
          <h3 className="text-xl font-semibold mb-4 border-b pb-2">Hero Section</h3>
          <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium">Title</label>
                <input name="heroTitle" defaultValue={data?.hero?.title} className="w-full border p-2 rounded" />
            </div>
            <div>
                <label className="block text-sm font-medium">Subtitle</label>
                <input name="heroSubtitle" defaultValue={data?.hero?.subtitle} className="w-full border p-2 rounded" />
            </div>
            <div>
                <label className="block text-sm font-medium">Description</label>
                <textarea name="heroDesc" defaultValue={data?.hero?.description} className="w-full border p-2 rounded h-24" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded shadow border">
          <h3 className="text-xl font-semibold mb-4 border-b pb-2">About Section</h3>
          <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium">Title</label>
                <input name="aboutTitle" defaultValue={data?.about?.title} className="w-full border p-2 rounded" />
            </div>
            <div>
                <label className="block text-sm font-medium">Content</label>
                <textarea name="aboutContent" defaultValue={data?.about?.content} className="w-full border p-2 rounded h-32" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded shadow border">
          <h3 className="text-xl font-semibold mb-4 border-b pb-2">Contact Info</h3>
          <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium">Email</label>
                <input name="email" defaultValue={data?.contact?.email} className="w-full border p-2 rounded" />
            </div>
            <div>
                <label className="block text-sm font-medium">LinkedIn URL</label>
                <input name="linkedin" defaultValue={data?.contact?.linkedin} className="w-full border p-2 rounded" />
            </div>
            <div>
                <label className="block text-sm font-medium">GitHub URL</label>
                <input name="github" defaultValue={data?.contact?.github} className="w-full border p-2 rounded" />
            </div>
          </div>
        </div>

        <SubmitButton />
      </form>
    </div>
  );
}
