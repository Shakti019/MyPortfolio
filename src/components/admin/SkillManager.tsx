"use client"

import { useState, useMemo, useRef } from "react"
import { createSkill, updateSkill, deleteSkill } from "@/app/actions/portfolio"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PlusCircle, Trash2, Pencil, Save, Search, X, Lightbulb } from "lucide-react"
import { useRouter } from "next/navigation"
import { 
  SKILLS_DATABASE, 
  SKILL_CATEGORIES, 
  searchSkills, 
  getSuggestedSkillsByCategory,
  getSkillsByCategory 
} from "@/lib/skillsDatabase"

interface Skill {
  _id: string
  name: string
  category: string
  level: number
  icon?: string
}

export default function SkillManager({ skills, recommendedSkills = [] }: { skills: Skill[], recommendedSkills?: string[] }) {
  const [loading, setLoading] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("browse")
  const [selectedSkills, setSelectedSkills] = useState<Map<string, string>>(new Map()) // skill name -> category
  const customFormRef = useRef<HTMLFormElement>(null)
  
  // Controlled state for "Add" form
  const [addFormState, setAddFormState] = useState({ name: "", category: "Frontend", level: 80, icon: "" })
  
  // Controlled state for "Edit" form
  const [editFormState, setEditFormState] = useState({ name: "", category: "Frontend", level: 80, icon: "" })
  
  const router = useRouter()

  // Get existing skill names for filtering
  const existingSkillNames = skills.map(s => s.name.toLowerCase())

  // Filter available skills based on search and category
  const filteredSkills = useMemo(() => {
    if (selectedCategory) {
      return getSkillsByCategory(selectedCategory)
        .filter(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
        .filter(skill => !existingSkillNames.includes(skill.toLowerCase()))
    }
    return searchSkills(searchQuery)
      .filter(skill => !existingSkillNames.includes(skill.toLowerCase()))
  }, [searchQuery, selectedCategory, existingSkillNames])

  // Get suggestions for currently selected category
  const suggestedSkills = useMemo(() => {
    if (selectedCategory) {
      return getSuggestedSkillsByCategory(selectedCategory, existingSkillNames)
    }
    return []
  }, [selectedCategory, existingSkillNames])

  async function handleAdd(formData: FormData) {
    setLoading(true)
    const result = await createSkill(formData)
    if (result?.error) {
      alert(result.error)
    } else {
      setAddFormState({ name: "", category: "Frontend", level: 80, icon: "" })
      setIsAdding(false)
      setSearchQuery("")
      setSelectedCategory(null)
      router.refresh()
    }
    setLoading(false)
  }

  async function handleUpdate(id: string, formData: FormData) {
    setLoading(true)
    const result = await updateSkill(id, formData)
    if (result?.error) {
      alert(result.error)
    } else {
      setEditingId(null)
      router.refresh()
    }
    setLoading(false)
  }

  const handleEditFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!editingId) return

    const formData = new FormData()
    formData.append("name", editFormState.name)
    formData.append("category", editFormState.category)
    formData.append("level", editFormState.level.toString())
    formData.append("icon", editFormState.icon)

    await handleUpdate(editingId, formData)
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure?")) return
    await deleteSkill(id)
    router.refresh()
  }

  const quickAddSkill = (skillName: string, category: string) => {
    setAddFormState({ name: skillName, category, level: 80, icon: "" })
    setIsAdding(true)
    setActiveTab("custom")
  }

  const toggleSkillSelection = (skillName: string, category: string) => {
    const newSelected = new Map(selectedSkills)
    if (newSelected.has(skillName)) {
      newSelected.delete(skillName)
    } else {
      newSelected.set(skillName, category)
    }
    setSelectedSkills(newSelected)
  }

  const handleBulkAddSkills = async () => {
    if (selectedSkills.size === 0) {
      alert("Please select at least one skill")
      return
    }

    setLoading(true)
    try {
      for (const [skillName, category] of selectedSkills) {
        const formData = new FormData()
        formData.append("name", skillName)
        formData.append("category", category)
        formData.append("level", "80")
        formData.append("icon", "")
        await createSkill(formData)
      }
      
      // Clear selections and close dialog
      setSelectedSkills(new Map())
      setIsAdding(false)
      setSearchQuery("")
      setSelectedCategory(null)
      router.refresh()
    } catch (error) {
      alert("Error adding skills. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (id?: string) => {
    if (id) {
      const skill = skills.find(s => s._id === id)
      if (skill) {
        setEditFormState({
          name: skill.name,
          category: skill.category,
          level: skill.level,
          icon: skill.icon || ""
        })
      }
      setEditingId(id)
      setIsAdding(false)
    } else {
      setIsAdding(true)
      setEditingId(null)
      setAddFormState({ name: "", category: "Frontend", level: 80, icon: "" })
    }
  }

  const handleCloseDialog = () => {
    setIsAdding(false)
    setEditingId(null)
    setAddFormState({ name: "", category: "Frontend", level: 80, icon: "" })
    setEditFormState({ name: "", category: "Frontend", level: 80, icon: "" })
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Skills</h2>
          <p className="text-sm text-muted-foreground mt-1">{skills.length} skills added</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
          <PlusCircle className="h-4 w-4" /> Add Skill
        </Button>
      </div>

      {/* Add/Edit Skill Modal with Tabs */}
      <Dialog open={isAdding || editingId !== null} onOpenChange={(open) => {
        if (!open) {
          handleCloseDialog()
        }
      }}>
        <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto [&::-webkit-scrollbar]:hidden scrollbar-hide">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Skill" : "Add New Skill"}</DialogTitle>
            <DialogDescription>
              {editingId 
                ? "Update your skill information" 
                : "Search from our database of 300+ technologies or add a custom skill"}
            </DialogDescription>
          </DialogHeader>

          {editingId ? (
            // EDIT MODE
            <div className="space-y-5 py-4">
              <form onSubmit={handleEditFormSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Skill Name *</Label>
                  <Input 
                    id="edit-name"
                    placeholder="React, Node.js, TypeScript, etc." 
                    required 
                    value={editFormState.name}
                    onChange={(e) => setEditFormState(prev => ({ ...prev, name: e.target.value }))}
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-category">Category *</Label>
                  <select 
                    id="edit-category"
                    value={editFormState.category}
                    onChange={(e) => setEditFormState(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  >
                    {SKILL_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-level">Proficiency (%) *</Label>
                    <Input 
                      id="edit-level"
                      type="number" 
                      min="1" 
                      max="100" 
                      required 
                      value={editFormState.level}
                      onChange={(e) => setEditFormState(prev => ({ ...prev, level: parseInt(e.target.value) || 0 }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-icon">Icon Name</Label>
                    <Input 
                      id="edit-icon"
                      placeholder="e.g., code, star" 
                      value={editFormState.icon}
                      onChange={(e) => setEditFormState(prev => ({ ...prev, icon: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t justify-end">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleCloseDialog}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
                    {loading ? "Saving..." : "Update Skill"}
                    {!loading && <Save className="h-4 w-4" />}
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            // ADD MODE with Tabs
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="browse">Browse Skills</TabsTrigger>
                <TabsTrigger value="custom">Custom Skill</TabsTrigger>
              </TabsList>

              {/* BROWSE TAB */}
              <TabsContent value="browse" className="space-y-4 py-4">
                {/* Category Selector */}
                <div className="space-y-2">
                  <Label>Filter by Category</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto [&::-webkit-scrollbar]:hidden scrollbar-hide">
                    <Button
                      variant={selectedCategory === null ? "default" : "outline"}
                      onClick={() => setSelectedCategory(null)}
                      className="justify-start text-xs"
                    >
                      All Categories
                    </Button>
                    {SKILL_CATEGORIES.map(category => (
                      <Button
                        key={category}
                        variant={selectedCategory === category ? "default" : "outline"}
                        onClick={() => setSelectedCategory(category)}
                        className="justify-start text-xs"
                      >
                        {category}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Search Box */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Search className="h-4 w-4" /> Search Skills
                  </Label>
                  <Input
                    placeholder="React, TypeScript, Docker, Python..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-sm"
                  />
                  {searchQuery && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchQuery("")}
                      className="text-xs"
                    >
                      <X className="h-3 w-3 mr-1" /> Clear
                    </Button>
                  )}
                </div>

                {/* Suggestions */}
                {!searchQuery && suggestedSkills.length > 0 && (
                  <div className="space-y-2 bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <Label className="flex items-center gap-2 text-xs text-blue-900">
                      <Lightbulb className="h-4 w-4" /> Recommended for {selectedCategory}
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {suggestedSkills.map(skill => (
                        <Badge
                          key={skill}
                          variant="secondary"
                          className="cursor-pointer hover:bg-blue-200 transition-colors"
                          onClick={() => quickAddSkill(skill, selectedCategory!)}
                        >
                          + {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills Grid */}
                {filteredSkills.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <p className="text-xs text-muted-foreground">{filteredSkills.length} skills available</p>
                      <p className="text-xs font-medium text-blue-600">{selectedSkills.size} selected</p>
                    </div>
                    <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto [&::-webkit-scrollbar]:hidden scrollbar-hide border rounded-lg p-3 bg-gray-50">
                      {filteredSkills.map(skill => {
                        const category = selectedCategory || SKILL_CATEGORIES.find(cat => 
                          (SKILLS_DATABASE[cat as keyof typeof SKILLS_DATABASE]).includes(skill)
                        )
                        const isSelected = selectedSkills.has(skill)
                        return (
                          <label
                            key={skill}
                            className="flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-white transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSkillSelection(skill, category || "Frontend")}
                              className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                            />
                            <span className="text-sm text-gray-700 flex-1">{skill}</span>
                            <Badge variant="outline" className="text-xs">{category}</Badge>
                          </label>
                        )
                      })}
                    </div>
                    {selectedSkills.size > 0 && (
                      <Button
                        onClick={handleBulkAddSkills}
                        disabled={loading}
                        className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white"
                      >
                        {loading ? "Adding..." : `Add ${selectedSkills.size} Skill${selectedSkills.size !== 1 ? "s" : ""}`}
                        {!loading && <Save className="h-4 w-4" />}
                      </Button>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    {searchQuery ? "No skills found. Try a custom skill." : "Select a category or search skills."}
                  </p>
                )}
              </TabsContent>

              {/* CUSTOM TAB */}
              <TabsContent value="custom" className="space-y-4 py-4">
                <form ref={customFormRef} action={handleAdd} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="custom-name">Skill Name *</Label>
                    <Input 
                      id="custom-name"
                      name="name"
                      placeholder="Enter custom skill name" 
                      required 
                      value={addFormState.name}
                      onChange={(e) => setAddFormState(prev => ({ ...prev, name: e.target.value }))}
                      autoFocus
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="custom-category">Category *</Label>
                    <select 
                      id="custom-category"
                      name="category"
                      value={addFormState.category}
                      onChange={(e) => setAddFormState(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border rounded-md text-sm"
                    >
                      {SKILL_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="custom-level">Proficiency (%) *</Label>
                      <Input 
                        id="custom-level"
                        name="level"
                        type="number" 
                        min="1" 
                        max="100" 
                        required 
                        value={addFormState.level}
                        onChange={(e) => setAddFormState(prev => ({ ...prev, level: parseInt(e.target.value) || 0 }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="custom-icon">Icon Name</Label>
                      <Input 
                        id="custom-icon"
                        name="icon"
                        placeholder="e.g., code, star" 
                        value={addFormState.icon}
                        onChange={(e) => setAddFormState(prev => ({ ...prev, icon: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t justify-end">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={handleCloseDialog}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading} className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
                      {loading ? "Saving..." : "Add Skill"}
                      {!loading && <Save className="h-4 w-4" />}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Skills Display Grid */}
      <div className="space-y-6">
        {skills.length > 0 ? (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {skills.map((skill) => (
              <div
                key={skill._id}
                className="group relative flex flex-col items-center justify-center p-4 rounded-lg border border-gray-200 bg-white hover:shadow-md hover:border-primary transition-all"
              >
                {/* Icon */}
                <div className="mb-2 h-10 w-10 flex items-center justify-center rounded-full bg-primary/10">
                  <span className="text-lg font-semibold text-primary">
                    {skill.name.charAt(0).toUpperCase()}
                  </span>
                </div>

                {/* Skill Name */}
                <p className="text-center text-sm font-medium text-gray-900 truncate w-full">
                  {skill.name}
                </p>

                {/* Action Buttons - Show on Hover */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-blue-500 hover:bg-blue-50"
                    onClick={() => handleOpenDialog(skill._id)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-red-500 hover:bg-red-50"
                    onClick={() => handleDelete(skill._id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="py-12 text-center bg-slate-50 rounded-lg border border-dashed">
            <PlusCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground mb-4">No skills added yet. Start by adding your first skill.</p>
            <Button onClick={() => handleOpenDialog()} variant="outline">Add First Skill</Button>
          </div>
        )}
      </div>
    </div>
  )
}
