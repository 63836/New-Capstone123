"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Megaphone, Edit, Trash2, Calendar } from "lucide-react"

export default function AdminAnnouncements() {
  const [user, setUser] = useState(null)
  const [announcements, setAnnouncements] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    priority: "",
    image: null,
  })
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/")
      return
    }

    const userData = JSON.parse(currentUser)
    if (!userData.isAdmin) {
      router.push("/dashboard")
      return
    }

    setUser(userData)
    loadAnnouncements()
  }, [router])

  const loadAnnouncements = () => {
    try {
      const storedAnnouncements = JSON.parse(localStorage.getItem("announcements") || "[]")
      setAnnouncements(storedAnnouncements.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate)))
    } catch (error) {
      console.error("Error loading announcements:", error)
      setAnnouncements([])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.content || !formData.priority) {
      alert("Please fill in all required fields")
      return
    }

    let imageData = null
    if (formData.image) {
      imageData = await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result)
        reader.readAsDataURL(formData.image)
      })
    } else if (editingId) {
      // Keep existing image if editing and no new image uploaded
      imageData = announcements.find((a) => a.id === editingId)?.image || null
    }

    const newAnnouncement = {
      id: editingId || Date.now().toString(),
      title: formData.title,
      content: formData.content,
      priority: formData.priority,
      image: imageData,
      createdDate: editingId ? announcements.find((a) => a.id === editingId)?.createdDate : new Date().toISOString(),
      createdBy: editingId ? announcements.find((a) => a.id === editingId)?.createdBy : user.email,
    }

    let updatedAnnouncements
    if (editingId) {
      updatedAnnouncements = announcements.map((announcement) =>
        announcement.id === editingId ? newAnnouncement : announcement,
      )
    } else {
      updatedAnnouncements = [...announcements, newAnnouncement]
    }

    try {
      setAnnouncements(updatedAnnouncements.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate)))
      localStorage.setItem("announcements", JSON.stringify(updatedAnnouncements))

      // Reset form
      setFormData({
        title: "",
        content: "",
        priority: "",
        image: null,
      })
      setShowForm(false)
      setEditingId(null)
    } catch (error) {
      console.error("Error saving announcement:", error)
      alert("Error saving announcement. Please try again.")
    }
  }

  const handleEdit = (announcement) => {
    setFormData({
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority,
      image: null, // Don't set the existing image in the form, but keep it in storage
    })
    setEditingId(announcement.id)
    setShowForm(true)
  }

  const handleDelete = (announcementId) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return

    try {
      const updatedAnnouncements = announcements.filter((announcement) => announcement.id !== announcementId)
      setAnnouncements(updatedAnnouncements)
      localStorage.setItem("announcements", JSON.stringify(updatedAnnouncements))
    } catch (error) {
      console.error("Error deleting announcement:", error)
      alert("Error deleting announcement. Please try again.")
    }
  }

  const getPriorityColor = (priority) => {
    const colors = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800",
    }
    return colors[priority] || "bg-gray-100 text-gray-800"
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-green-700"
            onClick={() => router.push("/admin")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Manage Announcements</h1>
        </div>
      </div>

      <div className="p-4">
        {/* Create Button */}
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="mb-6 bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Create New Announcement
          </Button>
        )}

        {/* Form */}
        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Announcement" : "Create New Announcement"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Announcement Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter announcement title..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Content *</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Enter announcement content..."
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority *</Label>
                  <select
                    id="priority"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full p-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="">Select priority</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">Announcement Image</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                  />
                  {editingId && !formData.image && announcements.find((a) => a.id === editingId)?.image && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-2">Current image:</p>
                      <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                        <img
                          src={announcements.find((a) => a.id === editingId)?.image || "/placeholder.svg"}
                          alt="Current announcement image"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                  {formData.image && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-2">New image preview:</p>
                      <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                        <img
                          src={URL.createObjectURL(formData.image) || "/placeholder.svg"}
                          alt="New announcement image preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false)
                      setEditingId(null)
                      setFormData({
                        title: "",
                        content: "",
                        priority: "",
                        image: null,
                      })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    {editingId ? "Update Announcement" : "Create Announcement"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Announcements List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">All Announcements ({announcements.length})</h2>
          {announcements.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">No announcements created yet.</CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <Card key={announcement.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{announcement.title}</CardTitle>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar className="h-4 w-4" />
                          {formatDate(announcement.createdDate)}
                          {announcement.createdBy && <span>• Created by: {announcement.createdBy}</span>}
                        </div>
                      </div>
                      <div className="flex gap-1 ml-4">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(announcement)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(announcement.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {announcement.image && (
                      <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden mb-4">
                        <img
                          src={announcement.image || "/placeholder.svg"}
                          alt={announcement.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <p className="text-gray-600 mb-4">{announcement.content}</p>

                    <div className="flex justify-between items-center">
                      <Badge className={getPriorityColor(announcement.priority)}>
                        {announcement.priority.charAt(0).toUpperCase() + announcement.priority.slice(1)} Priority
                      </Badge>
                      <div className="flex items-center text-gray-500">
                        <Megaphone className="h-4 w-4 mr-1" />
                        <span className="text-sm">Announcement</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
