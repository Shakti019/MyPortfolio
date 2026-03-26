"use client"

import { useState, useEffect } from "react"
import { updatePageContent } from "@/app/actions/portfolio"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { Pencil, Save, X, Mail, Phone, MapPin, Github, Linkedin, Twitter } from "lucide-react"

interface ContactData {
  email: string
  phone: string
  linkedin: string
  github: string
  twitter: string
  address: string
}

export default function ContactForm({ initialData }: { initialData: ContactData }) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<ContactData>(initialData)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setFormData(initialData)
  }, [initialData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const res = await updatePageContent({ contact: formData })

    if (res?.error) {
       alert(res.error);
    } else {
       setIsEditing(false)
       router.refresh()
    }
    setLoading(false)
  }

  const handleCancel = () => {
    setFormData(initialData)
    setIsEditing(false)
  }

  if (!isEditing) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>Your contact details and social links.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </Button>
        </CardHeader>
        <CardContent className="pt-6 grid gap-4 md:grid-cols-2">
           <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Email:</span>
              <span className="text-sm">{initialData.email || "Not set"}</span>
           </div>
           <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Phone:</span>
              <span className="text-sm">{initialData.phone || "Not set"}</span>
           </div>
           <div className="flex items-center gap-2 col-span-full">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Address:</span>
              <span className="text-sm">{initialData.address || "Not set"}</span>
           </div>
           
           <div className="mt-4 col-span-full border-t pt-4 grid gap-2">
             <div className="flex items-center gap-2">
                <Linkedin className="h-4 w-4 text-blue-600" />
                <a href={initialData.linkedin} target="_blank" className="text-sm hover:underline truncate text-blue-600">{initialData.linkedin || "Not set"}</a>
             </div>
             <div className="flex items-center gap-2">
                <Github className="h-4 w-4" />
                <a href={initialData.github} target="_blank" className="text-sm hover:underline truncate">{initialData.github || "Not set"}</a>
             </div>
             <div className="flex items-center gap-2">
                <Twitter className="h-4 w-4 text-sky-500" />
                <a href={initialData.twitter} target="_blank" className="text-sm hover:underline truncate text-sky-500">{initialData.twitter || "Not set"}</a>
             </div>
           </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-primary">
      <CardHeader>
        <CardTitle>Edit Contact Information</CardTitle>
        <CardDescription>Update your contact details and social links.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1 234 567 890"
                />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="City, Country"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedin">LinkedIn URL</Label>
            <Input
              id="linkedin"
              name="linkedin"
              value={formData.linkedin}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="github">GitHub URL</Label>
            <Input
              id="github"
              name="github"
              value={formData.github}
              onChange={handleChange}
              placeholder="https://github.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="twitter">Twitter / X URL</Label>
            <Input
              id="twitter"
              name="twitter"
              value={formData.twitter}
              onChange={handleChange}
              placeholder="https://twitter.com/..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={handleCancel}>Cancel</Button>
            <Button type="submit" disabled={loading}>
                <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
