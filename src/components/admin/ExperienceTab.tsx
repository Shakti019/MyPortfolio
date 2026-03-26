// src/components/admin/ExperienceTab.tsx
"use client";

import { useFormStatus } from "react-dom";
import { createExperience, deleteExperience } from "../../app/actions/portfolio";
import { useState } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`bg-blue-600 text-white px-4 py-2 rounded w-full ${pending ? 'opacity-50' : ''}`}
    >
      {pending ? "Adding..." : "Add Experience"}
    </button>
  );
}

export default function ExperienceTab({ data }: { data: any[] }) {
  const [success, setSuccess] = useState("");

  async function handleAdd(formData: FormData) {
    const res = await createExperience(formData);
    if (res.success) {
      setSuccess("Experience added!");
      setTimeout(() => setSuccess(""), 3000);
    }
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Manage Experience</h2>
      
      {/* Create Form */}
      <div className="bg-white p-6 rounded shadow border">
        <h3 className="text-lg font-semibold mb-4">Add Work History</h3>
        <form action={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="company" placeholder="Company Name" className="border p-2 rounded" required />
          <input name="position" placeholder="Job Title" className="border p-2 rounded" required />
          <input name="startDate" placeholder="Start Date (e.g. 2022)" className="border p-2 rounded" required />
          <input name="endDate" placeholder="End Date (or 'Present')" className="border p-2 rounded" />
          <textarea name="description" placeholder="Description of role..." className="col-span-2 border p-2 rounded h-24" />
          <button type="submit" className="col-span-2 bg-blue-600 text-white px-4 py-2 rounded">
             {/* Simple button if using standard submit flow */}
             Add Experience
          </button>
        </form>
        {success && <p className="text-green-600 text-sm mt-2">{success}</p>}
      </div>

      {/* List */}
      <div className="bg-white p-6 rounded shadow border">
        <h3 className="text-lg font-semibold mb-4">Existing Experience</h3>
        <ul className="space-y-4">
          {data.map((item) => (
            <li key={item._id} className="border-b pb-4 last:border-0 relative">
              <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-lg">{item.position}</h4>
                    <p className="text-gray-600">{item.company} | {item.startDate} - {item.endDate}</p>
                    <p className="text-sm mt-2">{item.description}</p>
                  </div>
                  <button 
                    onClick={() => deleteExperience(item._id)}
                    className="text-red-500 hover:text-red-700 text-sm absolute top-0 right-0 bg-white px-2 py-1 border rounded"
                  >
                    Delete
                  </button>
              </div>
            </li>
          ))}
          {data.length === 0 && <p className="text-gray-500">No experience added yet.</p>}
        </ul>
      </div>
    </div>
  );
}
