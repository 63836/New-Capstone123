"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Gift, Edit, Trash2, Coins } from "lucide-react"

export default function AdminRewards() {
  const [user, setUser] = useState(null)
  const [rewards, setRewards] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    points: "",
    category: "",
    stock: "",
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
    loadRewards()
  }, [router])

  const loadRewards = () => {
    const defaultRewards = [
      {
        id: "1",
        name: "Rice (5kg)",
        title: "Rice (5kg)",
        description: "Premium quality rice, perfect for families",
        points: 100,
        category: "food",
        stock: 20,
        image: "/placeholder.svg?height=100&width=100",
        createdBy: "system",
        createdDate: new Date().toISOString(),
      },
      {
        id: "2",
        name: "Grocery Voucher",
        title: "Grocery Voucher",
        description: "₱500 grocery voucher for local stores",
        points: 150,
        category: "voucher",
        stock: 15,
        image: "/placeholder.svg?height=100&width=100",
        createdBy: "system",
        createdDate: new Date().toISOString(),
      },
      {
        id: "3",
        name: "School Supplies Kit",
        title: "School Supplies Kit",
        description: "Complete school supplies for students",
        points: 75,
        category: "education",
        stock: 25,
        image: "/placeholder.svg?height=100&width=100",
        createdBy: "system",
        createdDate: new Date().toISOString(),
      },
      {
        id: "4",
        name: "Medicine Kit",
        title: "Medicine Kit",
        description: "Basic first aid and medicine kit",
        points: 120,
        category: "health",
        stock: 10,
        image: "/placeholder.svg?height=100&width=100",
        createdBy: "system",
        createdDate: new Date().toISOString(),
      },
      {
        id: "5",
        name: "Eco Bag Set",
        title: "Eco Bag Set",
        description: "Set of 3 reusable eco-friendly bags",
        points: 50,
        category: "lifestyle",
        stock: 30,
        image: "/placeholder.svg?height=100&width=100",
        createdBy: "system",
        createdDate: new Date().toISOString(),
      },
      {
        id: "6",
        name: "Water Jug (5L)",
        title: "Water Jug (5L)",
        description: "BPA-free water jug with dispenser",
        points: 80,
        category: "lifestyle",
        stock: 12,
        image: "/placeholder.svg?height=100&width=100",
        createdBy: "system",
        createdDate: new Date().toISOString(),
      },
    ]

    try {
      const storedRewards = JSON.parse(localStorage.getItem("rewards") || "[]")

      if (storedRewards.length === 0) {
        // No rewards in storage, initialize with defaults
        localStorage.setItem("rewards", JSON.stringify(defaultRewards))
        setRewards(defaultRewards.sort((a, b) => a.points - b.points))
      } else {
        // Normalize stored rewards to ensure consistency
        const normalizedRewards = storedRewards.map((reward) => ({
          ...reward,
          name: reward.name || reward.title, // Ensure name property exists
          title: reward.title || reward.name, // Ensure title property exists
          stock: reward.stock !== undefined ? reward.stock : 10, // Default stock if missing
          category: reward.category || "lifestyle", // Default category if missing
        }))

        setRewards(normalizedRewards.sort((a, b) => a.points - b.points))

        // Update localStorage with normalized data
        localStorage.setItem("rewards", JSON.stringify(normalizedRewards))
      }
    } catch (error) {
      console.error("Error loading rewards:", error)
      // Fallback to default rewards on error
      localStorage.setItem("rewards", JSON.stringify(defaultRewards))
      setRewards(defaultRewards.sort((a, b) => a.points - b.points))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.description || !formData.points || !formData.category || !formData.stock) {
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
      imageData = rewards.find((r) => r.id === editingId)?.image || null
    }

    const newReward = {
      id: editingId || Date.now().toString(),
      title: formData.title,
      name: formData.title, // Ensure both title and name exist
      description: formData.description,
      points: Number.parseInt(formData.points, 10),
      category: formData.category,
      stock: Number.parseInt(formData.stock, 10),
      image: imageData,
      createdDate: editingId ? rewards.find((r) => r.id === editingId)?.createdDate : new Date().toISOString(),
      createdBy: editingId ? rewards.find((r) => r.id === editingId)?.createdBy : user.email,
    }

    let updatedRewards
    if (editingId) {
      updatedRewards = rewards.map((reward) => (reward.id === editingId ? newReward : reward))
    } else {
      updatedRewards = [...rewards, newReward]
    }

    try {
      setRewards(updatedRewards.sort((a, b) => a.points - b.points))
      localStorage.setItem("rewards", JSON.stringify(updatedRewards))

      // Reset form
      setFormData({
        title: "",
        description: "",
        points: "",
        category: "",
        stock: "",
        image: null,
      })
      setShowForm(false)
      setEditingId(null)
    } catch (error) {
      console.error("Error saving rewards:", error)
      alert("Error saving reward. Please try again.")
    }
  }

  const handleEdit = (reward) => {
    setFormData({
      title: reward.title || reward.name,
      description: reward.description,
      points: reward.points.toString(),
      category: reward.category,
      stock: reward.stock.toString(),
      image: null, // Don't set the existing image in the form, but keep it in storage
    })
    setEditingId(reward.id)
    setShowForm(true)
  }

  const handleDelete = (rewardId) => {
    if (!confirm("Are you sure you want to delete this reward?")) return

    try {
      const updatedRewards = rewards.filter((reward) => reward.id !== rewardId)
      setRewards(updatedRewards)
      localStorage.setItem("rewards", JSON.stringify(updatedRewards))
    } catch (error) {
      console.error("Error deleting reward:", error)
      alert("Error deleting reward. Please try again.")
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      food: "bg-orange-100 text-orange-800",
      voucher: "bg-purple-100 text-purple-800",
      education: "bg-blue-100 text-blue-800",
      health: "bg-red-100 text-red-800",
      lifestyle: "bg-green-100 text-green-800",
      merchandise: "bg-green-100 text-green-800",
      service: "bg-purple-100 text-purple-800",
      discount: "bg-orange-100 text-orange-800",
    }
    return colors[category] || "bg-gray-100 text-gray-800"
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
          <h1 className="text-lg font-semibold">Manage Rewards</h1>
        </div>
      </div>

      <div className="p-4">
        {/* Create Button */}
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="mb-6 bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Create New Reward
          </Button>
        )}

        {/* Form */}
        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Reward" : "Create New Reward"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Reward Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter reward title..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter reward description..."
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="points">Points Required *</Label>
                    <Input
                      id="points"
                      type="number"
                      value={formData.points}
                      onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                      placeholder="Points needed"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">Stock Quantity *</Label>
                    <Input
                      id="stock"
                      type="number"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                      placeholder="Available stock"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md"
                      required
                    >
                      <option value="">Select category</option>
                      <option value="food">Food</option>
                      <option value="voucher">Voucher</option>
                      <option value="education">Education</option>
                      <option value="health">Health</option>
                      <option value="lifestyle">Lifestyle</option>
                      <option value="merchandise">Merchandise</option>
                      <option value="service">Service</option>
                      <option value="discount">Discount</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">Reward Image</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                  />
                  {editingId && !formData.image && rewards.find((r) => r.id === editingId)?.image && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-600 mb-2">Current image:</p>
                      <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                        <img
                          src={rewards.find((r) => r.id === editingId)?.image || "/placeholder.svg"}
                          alt="Current reward image"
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
                          alt="New reward image preview"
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
                        description: "",
                        points: "",
                        category: "",
                        stock: "",
                        image: null,
                      })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    {editingId ? "Update Reward" : "Create Reward"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Rewards List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">All Rewards ({rewards.length})</h2>
          {rewards.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">No rewards created yet.</CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rewards.map((reward) => (
                <Card key={reward.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{reward.title || reward.name}</CardTitle>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => handleEdit(reward)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(reward.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {reward.createdBy && <p className="text-xs text-gray-500">Created by: {reward.createdBy}</p>}
                  </CardHeader>
                  <CardContent>
                    {reward.image && reward.image !== "/placeholder.svg?height=100&width=100" ? (
                      <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden mb-4">
                        <img
                          src={reward.image || "/placeholder.svg"}
                          alt={reward.title || reward.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                        <Gift className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    <p className="text-gray-600 mb-4 text-sm">{reward.description}</p>

                    <div className="flex justify-between items-center mb-2">
                      <Badge className={getCategoryColor(reward.category)}>
                        {reward.category.charAt(0).toUpperCase() + reward.category.slice(1)}
                      </Badge>
                      <div className="flex items-center text-green-600 font-semibold">
                        <Coins className="h-4 w-4 mr-1" />
                        {reward.points} pts
                      </div>
                    </div>

                    <div className="text-sm text-gray-500">Stock: {reward.stock} available</div>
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
