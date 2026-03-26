// src/components/admin/SkillsTab.tsx
"use client";

import { useFormStatus } from "react-dom";
import { createSkill, deleteSkill } from "../../app/actions/portfolio";
import { useState } from "react";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`bg-blue-600 text-white px-4 py-2 rounded w-full ${pending ? 'opacity-50' : ''}`}
    >
      {pending ? "Adding..." : "Add Skill"}
    </button>
  );
}

export default function SkillsTab({ data }: { data: any[] }) {
  const [success, setSuccess] = useState("");

  async function handleAdd(formData: FormData) {
    const res = await createSkill(formData);
    if (res.success) {
      setSuccess("Skill added!");
      setTimeout(() => setSuccess(""), 3000);
    }
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Manage Skills</h2>
      
      {/* Create Form */}
      <div className="bg-white p-6 rounded shadow border">
        <h3 className="text-lg font-semibold mb-4">Add New Skill</h3>
        <form action={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input name="name" placeholder="Skill Name (e.g. React)" className="border p-2 rounded" required />
          <input name="level" type="number" min="0" max="100" placeholder="Proficiency (0-100)" className="border p-2 rounded" required />
          <SubmitButton />
        </form>
        {success && <p className="text-green-600 text-sm mt-2">{success}</p>}
      </div>

      {/* List */}
      <div className="bg-white p-6 rounded shadow border">
        <h3 className="text-lg font-semibold mb-4">Existing Skills</h3>
        <ul className="space-y-4">
          {data.map((skill) => (
            <li key={skill._id} className="flex justify-between items-center border-b pb-2 last:border-0">
              <div>
                <p className="font-semibold">{skill.name}</p>
                <div className="w-48 h-2 bg-gray-200 rounded-full mt-1">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${skill.level}%` }}></div>
                </div>
              </div>
              <button 
                onClick={() => deleteSkill(skill._id)}
                className="text-red-500 hover:text-red-700 text-sm"
              >
                Delete
              </button>
            </li>
          ))}
          {data.length === 0 && <p className="text-gray-500">No skills added yet.</p>}
        </ul>
      </div>
    </div>
  );
}
