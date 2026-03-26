// src/components/admin/AdminDashboard.tsx
"use client";

import { useState } from "react";
import ContentTab from "./ContentTab";
import SkillsTab from "./SkillsTab";
import ExperienceTab from "./ExperienceTab";
import EducationTab from "./EducationTab";
import CVManager from "./CVManager";
import CreateProjectForm from "../CreateProjectForm";
import { Button } from "../ui/button";
import { deleteProject } from "../../app/actions/portfolio";

export default function AdminDashboard({ data }: { data: { content: any; skills: any[]; experience: any[]; education: any[]; projects: any[]; cvs: any[] } }) {
  const { content, skills, experience, education, projects, cvs } = data;
  const [activeTab, setActiveTab] = useState("content");

  const tabs = [
    { id: "content", label: "Page Content" },
    { id: "projects", label: "Projects" },
    { id: "skills", label: "Skills" },
    { id: "experience", label: "Experience" },
    { id: "education", label: "Education" },
    { id: "cv", label: "CV/Resume" },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar / Tabs */}
      <aside className="w-full md:w-64 shrink-0 space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full text-left px-4 py-3 rounded transition-colors ${
              activeTab === tab.id 
                ? "bg-slate-900 text-white font-medium shadow-md" 
                : "bg-slate-50 hover:bg-slate-100 text-slate-600 border border-transparent hover:border-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-white p-6 rounded-lg border shadow-sm">
        {activeTab === "content" && <ContentTab data={content} />}
        
        {activeTab === "skills" && <SkillsTab data={skills} key={skills.length} />}
        
        {activeTab === "experience" && <ExperienceTab data={experience} key={experience.length} />}
        
        {activeTab === "education" && <EducationTab data={education} key={education.length} />}
        
        {activeTab === "cv" && <CVManager cvs={cvs} key={cvs.length} />}
        
        {activeTab === "projects" && (
          <div className="space-y-8">
            <h2 className="text-2xl font-bold">Manage Projects</h2>
            <div className="bg-slate-50 p-6 rounded border">
              <h3 className="text-lg font-semibold mb-4">Add New Project</h3>
              <CreateProjectForm />
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Existing Projects</h3>
              <div className="space-y-4">
                {projects.map((project: any) => (
                  <div key={project._id} className="bg-white border p-4 rounded-lg shadow-sm flex justify-between items-center group">
                    <div>
                      <h4 className="font-bold text-lg">{project.title}</h4>
                      <p className="text-sm text-gray-500 truncate max-w-md">{project.description}</p>
                    </div>
                    <form action={async () => { await deleteProject(project._id); }}>
                      <Button variant="destructive" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        Delete
                      </Button>
                    </form>
                  </div>
                ))}
                {projects.length === 0 && (
                   <p className="text-gray-500 italic">No projects added yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
