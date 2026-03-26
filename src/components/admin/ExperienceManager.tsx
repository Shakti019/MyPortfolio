"use client"

import { useState, useEffect } from "react"
import { createExperience, updateExperience, deleteExperience } from "@/app/actions/portfolio"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Trash2, Plus, Pencil, Save, Briefcase } from "lucide-react"
import { useRouter } from "next/navigation"

interface Experience {
  _id: string
  position: string
  company: string
  startDate: string
  endDate?: string
  description?: string
}

interface FormState {
  position: string
  company: string
  startDate: string
  endDate: string
  description: string
}

const initialFormState: FormState = {
  position: "",
  company: "",
  startDate: "",
  endDate: "",
  description: "",
}

export default function ExperienceManager({ experience }: { experience: Experience[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [formState, setFormState] = useState<FormState>(initialFormState)
  const router = useRouter()

  // Load form data when editing
  useEffect(() => {
    if (editingId) {
      const expItem = experience.find(e => e._id === editingId)
      if (expItem) {
        setFormState({
          position: expItem.position || "",
          company: expItem.company || "",
          startDate: formatDateForInput(expItem.startDate) || "",
          endDate: formatDateForInput(expItem.endDate) || "",
          description: expItem.description || "",
        })
      }
    } else {
      setFormState(initialFormState)
    }
  }, [editingId, experience])

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await createExperience(formData)
    if (result?.error) {
        alert(result.error)
    } else {
        setIsAdding(false)
        setFormState(initialFormState)
        router.refresh()
    }
    setLoading(false)
  }

  async function handleUpdate(id: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await updateExperience(id, formData)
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
    if (!confirm("Are you sure you want to delete this experience?")) return;
    await deleteExperience(id)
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

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Experience</h2>
          <p className="text-sm text-muted-foreground mt-1">{experience.length} positions added</p>
        </div>
        <Button onClick={() => { setIsAdding(true); setEditingId(null); }} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
          <Plus className="h-4 w-4" /> Add Position
        </Button>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isAdding || editingId !== null} onOpenChange={onDialogOpenChange}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Experience" : "Add New Experience"}</DialogTitle>
            <DialogDescription>{editingId ? "Update your work experience" : "Add a new position to your experience history."}</DialogDescription>
          </DialogHeader>

          <form onSubmit={editingId ? (e) => handleUpdate(editingId, e) : handleAdd} className="space-y-4 py-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="position">Position *</Label>
                <Input 
                  name="position" 
                  placeholder="Frontend Developer, Product Manager, etc." 
                  required 
                  value={formState.position}
                  onChange={(e) => handleInputChange("position", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Company *</Label>
                <Input 
                  name="company" 
                  placeholder="Company name" 
                  required 
                  value={formState.company}
                  onChange={(e) => handleInputChange("company", e.target.value)}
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

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea 
                name="description" 
                placeholder="Describe your role, achievements, and responsibilities..." 
                rows={4}
                value={formState.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
              />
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
                {loading ? "Saving..." : editingId ? "Update Experience" : "Add Experience"}
                {!loading && <Save className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Experience List */}
      <div className="space-y-4">
        {experience.length > 0 ? (
          experience.map((exp) => (
            <Card key={exp._id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <CardTitle className="text-lg">{exp.position}</CardTitle>
                    <CardDescription className="font-medium text-primary mt-1">{exp.company}</CardDescription>
                  </div>
                  <span className="text-sm text-gray-500 text-right whitespace-nowrap" suppressHydrationWarning>
                    {new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Present'}
                  </span>
                </div>
              </CardHeader>
              {exp.description && (
                <CardContent className="pb-3">
                  <p className="text-sm text-gray-600 leading-relaxed">{exp.description}</p>
                </CardContent>
              )}
              <CardFooter className="flex justify-end gap-2 pt-0">
                <Button 
                  size="sm" 
                  onClick={() => setEditingId(exp._id)} 
                  className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                  title="Edit this experience"
                >
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => handleDelete(exp._id)} 
                  className="gap-2 bg-red-600 hover:bg-red-700 text-white"
                  title="Delete this experience"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </Button>
              </CardFooter>
            </Card>
          ))
        ) : (
          /* Empty State */
          <div className="py-12 text-center bg-slate-50 rounded-lg border border-dashed">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground mb-4">No experience entries yet. Add your work history.</p>
            <Button onClick={() => { setIsAdding(true); setEditingId(null); }} variant="outline">Add First Experience</Button>
          </div>
        )}
      </div>
    </div>
  )
}
