"use client"

import { useState } from "react"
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

export default function EducationManager({ education }: { education: Education[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleAdd(formData: FormData) {
    setLoading(true)
    const result = await createEducation(formData)
    if (result?.error) {
        alert(result.error)
    } else {
        setIsAdding(false)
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
      <Dialog open={isAdding || editingId !== null} onOpenChange={(open) => {
        if (!open) {
          setIsAdding(false)
          setEditingId(null)
        }
      }}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Education" : "Add New Education"}</DialogTitle>
            <DialogDescription>{editingId ? "Update your education details" : "Add a new degree or certification."}</DialogDescription>
          </DialogHeader>

          <form action={editingId ? (formData) => handleUpdate(editingId, formData) : handleAdd} className="space-y-4 py-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <Label htmlFor="degree">Degree *</Label>
                <Input name="degree" placeholder="BS Computer Science, MBA, etc." required defaultValue={editingId ? education.find(e => e._id === editingId)?.degree || "" : ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="school">School/University *</Label>
                <Input name="school" placeholder="Institution name" required defaultValue={editingId ? education.find(e => e._id === editingId)?.school || "" : ""} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input 
                  type="date" 
                  name="startDate" 
                  required 
                  defaultValue={editingId ? formatDateForInput(education.find(e => e._id === editingId)?.startDate) : ""} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input 
                  type="date" 
                  name="endDate" 
                  placeholder="Leave empty if current"
                  defaultValue={editingId ? formatDateForInput(education.find(e => e._id === editingId)?.endDate) : ""} 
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
