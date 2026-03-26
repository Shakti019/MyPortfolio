"use client"

import { useState, useEffect } from "react"
import { createEducation, updateEducation, deleteEducation } from "@/app/actions/portfolio"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Trash2, Plus, Pencil, Save, GraduationCap } from "lucide-react"
import { useRouter } from "next/navigation"

interface Education {
  _id: string
  degree: string
  school: string
  startDate: string
  endDate?: string
}

interface FormState {
  degree: string
  school: string
  startDate: string
  endDate: string
}

const initialFormState: FormState = {
  degree: "",
  school: "",
  startDate: "",
  endDate: "",
}

export default function EducationManager({ education }: { education: Education[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [formState, setFormState] = useState<FormState>(initialFormState)
  const router = useRouter()

  // Load form data when editing
  useEffect(() => {
    if (editingId) {
      const eduItem = education.find(e => e._id === editingId)
      if (eduItem) {
        setFormState({
          degree: eduItem.degree || "",
          school: eduItem.school || "",
          startDate: formatDateForInput(eduItem.startDate) || "",
          endDate: formatDateForInput(eduItem.endDate) || "",
        })
      }
    } else {
      setFormState(initialFormState)
    }
  }, [editingId, education])

  async function handleAdd(formData: FormData) {
    setLoading(true)
    const result = await createEducation(formData)
    if (result?.error) {
        alert(result.error)
    } else {
        setIsAdding(false)
        setFormState(initialFormState)
        router.refresh()
    }
    setLoading(false)
  }

  async function handleUpdate(id: string, formData: FormData) {
    setLoading(true)
    const result = await updateEducation(id, formData)
    if (result?.error) {
        alert(result.error)
    } else {
        setEditingId(null)
        setFormState(initialFormState)
        router.refresh()
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this education?")) return;
    await deleteEducation(id)
    router.refresh()
  }

  function formatDateForInput(dateString?: string) {
    if (!dateString) return "";
    return new Date(dateString).toISOString().split('T')[0];
  }

  function handleInputChange(field: keyof FormState, value: string) {
    setFormState(prev => ({
      ...prev,
      [field]: value
    }))
  }

  function onDialogOpenChange(open: boolean) {
    if (!open) {
      setIsAdding(false)
      setEditingId(null)
      setFormState(initialFormState)
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    if (editingId) {
      handleUpdate(editingId, formData)
    } else {
      handleAdd(formData)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Education</h2>
          <p className="text-sm text-muted-foreground mt-1">{education.length} entries added</p>
        </div>
        <Button onClick={() => { setIsAdding(true); setEditingId(null); }} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
          <Plus className="h-4 w-4" /> Add Education
        </Button>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isAdding || editingId !== null} onOpenChange={onDialogOpenChange}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Education" : "Add New Education"}</DialogTitle>
            <DialogDescription>{editingId ? "Update your education details" : "Add a new degree or certification."}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="degree">Degree *</Label>
                <Input 
                  name="degree" 
                  placeholder="BS Computer Science, MBA, etc." 
                  required 
                  value={formState.degree}
                  onChange={(e) => handleInputChange("degree", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school">School/University *</Label>
                <Input 
                  name="school" 
                  placeholder="Institution name" 
                  required 
                  value={formState.school}
                  onChange={(e) => handleInputChange("school", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input 
                  type="date" 
                  name="startDate" 
                  required 
                  value={formState.startDate}
                  onChange={(e) => handleInputChange("startDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input 
                  type="date" 
                  name="endDate" 
                  placeholder="Leave empty if current"
                  value={formState.endDate}
                  onChange={(e) => handleInputChange("endDate", e.target.value)}
                />
              </div>
            </div>

            {/* Form Buttons */}
            <div className="flex gap-3 pt-4 border-t justify-end">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setIsAdding(false)
                  setEditingId(null)
                  setFormState(initialFormState)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
                {loading ? "Saving..." : editingId ? "Update Education" : "Add Education"}
                {!loading && <Save className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Education List */}
      <div className="space-y-4">
        {education.length > 0 ? (
          education.map((edu) => (
            <Card key={edu._id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <CardTitle className="text-lg">{edu.degree}</CardTitle>
                    <CardDescription className="font-medium text-primary mt-1">{edu.school}</CardDescription>
                  </div>
                  <span className="text-sm text-gray-500 text-right whitespace-nowrap" suppressHydrationWarning>
                    {new Date(edu.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {edu.endDate ? new Date(edu.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Present'}
                  </span>
                </div>
              </CardHeader>
              <CardFooter className="flex justify-end gap-2 pt-0">
                <Button variant="outline" size="sm" onClick={() => setEditingId(edu._id)} className="gap-2">
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(edu._id)} className="gap-2">
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          /* Empty State */
          <div className="py-12 text-center bg-slate-50 rounded-lg border border-dashed">
            <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground mb-4">No education entries yet. Add your academic background.</p>
            <Button onClick={() => { setIsAdding(true); setEditingId(null); }} variant="outline">Add First Education</Button>
          </div>
        )}
      </div>
    </div>
  )
}
