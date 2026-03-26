// src/components/admin/EducationTab.tsx
"use client";

import { useFormStatus } from "react-dom";
import { createEducation, deleteEducation } from "../../app/actions/portfolio";
import { useState } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`bg-blue-600 text-white px-4 py-2 rounded w-full ${pending ? 'opacity-50' : ''}`}
    >
      {pending ? "Adding..." : "Add Education"}
    </button>
  );
}

export default function EducationTab({ data }: { data: any[] }) {
  const [success, setSuccess] = useState("");

  async function handleAdd(formData: FormData) {
    const res = await createEducation(formData);
    if (res.success) {
      setSuccess("Education added!");
      setTimeout(() => setSuccess(""), 3000);
    }
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Manage Education</h2>
      
      {/* Create Form */}
      <div className="bg-white p-6 rounded shadow border">
        <h3 className="text-lg font-semibold mb-4">Add School/Degree</h3>
        <form action={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="school" placeholder="School/University" className="border p-2 rounded" required />
          <input name="degree" placeholder="Degree/Cert" className="border p-2 rounded" required />
          <input name="startDate" placeholder="Start Year" className="border p-2 rounded" required />
          <input name="endDate" placeholder="End Year" className="border p-2 rounded" />
          <button type="submit" className="col-span-2 bg-blue-600 text-white px-4 py-2 rounded">
             Add Education
          </button>
        </form>
        {success && <p className="text-green-600 text-sm mt-2">{success}</p>}
      </div>

      {/* List */}
      <div className="bg-white p-6 rounded shadow border">
        <h3 className="text-lg font-semibold mb-4">Existing Education</h3>
        <ul className="space-y-4">
          {data.map((item) => (
            <li key={item._id} className="border-b pb-4 last:border-0 relative">
              <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-lg">{item.school}</h4>
                    <p className="text-gray-600">{item.degree} | {item.startDate} - {item.endDate}</p>
                  </div>
                  <button 
                    onClick={() => deleteEducation(item._id)}
                    className="text-red-500 hover:text-red-700 text-sm absolute top-0 right-0 bg-white px-2 py-1 border rounded"
                  >
                    Delete
                  </button>
              </div>
            </li>
          ))}
          {data.length === 0 && <p className="text-gray-500">No education added yet.</p>}
        </ul>
      </div>
    </div>
  );
}
