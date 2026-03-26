"use client"

import { useState, useEffect } from "react"
import { updatePageContent } from "@/app/actions/portfolio"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { Pencil, Save, X, ImageIcon } from "lucide-react"

interface HeroData {
  title: string
  subtitle: string
  description: string
  imageUrl: string
}

export default function HeroForm({ initialData }: { initialData: HeroData }) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<HeroData>(initialData)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setFormData(initialData)
  }, [initialData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const res = await updatePageContent({ hero: formData })

    if (res?.error) {
       alert(res.error);
    } else {
       setIsEditing(false)
       router.refresh()
    }
    setLoading(false)
  }

  if (!isEditing) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                    <CardTitle>Hero Section</CardTitle>
                    <CardDescription>Main introduction of your portfolio.</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                    <Pencil className="mr-2 h-4 w-4" /> Edit
                </Button>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
                <div className="p-4 bg-slate-50 rounded-lg border">
                    <h3 className="text-2xl font-bold text-gray-900">{initialData.title || "No Title"}</h3>
                    <p className="text-lg text-primary font-medium mt-1">{initialData.subtitle || "No Subtitle"}</p>
                    <p className="mt-4 text-gray-600 max-w-2xl">{initialData.description || "No description provided."}</p>
                    {initialData.imageUrl && (
                         <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground p-2 bg-white rounded border inline-flex">
                            <ImageIcon className="h-4 w-4" />
                            <span className="truncate max-w-[200px]">{initialData.imageUrl}</span>
                         </div>
                    )}
                </div>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="border-2 border-primary">
      <CardHeader>
        <CardTitle>Edit Hero Section</CardTitle>
        <CardDescription>Update the main hero section of your portfolio.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Building Digital Experiences"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="subtitle">Subtitle</Label>
            <Input
              id="subtitle"
              name="subtitle"
              value={formData.subtitle}
              onChange={handleChange}
              placeholder="e.g. Full Stack Developer"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief introduction..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="/images/hero.png"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => { setFormData(initialData); setIsEditing(false); }}>Cancel</Button>
            <Button type="submit" disabled={loading}>
                <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
