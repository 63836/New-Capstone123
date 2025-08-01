"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Gift, Coins, ShoppingCart, Check } from "lucide-react"
import { BottomNavigation } from "@/components/bottom-navigation"

export default function RewardsPage() {
  const [user, setUser] = useState(null)
  const [rewards, setRewards] = useState([])
  const [selectedReward, setSelectedReward] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/")
      return
    }

    const userData = JSON.parse(currentUser)
    if (userData.isAdmin) {
      router.push("/admin")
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
        setRewards(defaultRewards)
      } else {
        // Normalize stored rewards to ensure consistency
        const normalizedRewards = storedRewards.map((reward) => ({
          ...reward,
          name: reward.name || reward.title, // Ensure name property exists
          title: reward.title || reward.name, // Ensure title property exists
          stock: reward.stock !== undefined ? reward.stock : 10, // Default stock if missing
          category: reward.category || "lifestyle", // Default category if missing
        }))

        setRewards(normalizedRewards)

        // Update localStorage with normalized data
        localStorage.setItem("rewards", JSON.stringify(normalizedRewards))
      }
    } catch (error) {
      console.error("Error loading rewards:", error)
      // Fallback to default rewards on error
      localStorage.setItem("rewards", JSON.stringify(defaultRewards))
      setRewards(defaultRewards)
    }
  }

  const handleRedeem = (reward) => {
    if (user.points < reward.points) {
      alert("Insufficient points!")
      return
    }

    if (reward.stock <= 0) {
      alert("Item out of stock!")
      return
    }

    // Deduct points from user
    const updatedUser = {
      ...user,
      points: user.points - reward.points,
      transactions: [
        ...(user.transactions || []),
        {
          description: `Redeemed: ${reward.name || reward.title}`,
          points: reward.points,
          type: "redeemed",
          date: new Date().toISOString(),
          verificationCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
        },
      ],
    }

    setUser(updatedUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedUser))

    // Update users in localStorage
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const updatedUsers = users.map((u) => (u.id === user.id ? updatedUser : u))
    localStorage.setItem("users", JSON.stringify(updatedUsers))

    // Update reward stock
    const updatedRewards = rewards.map((r) => (r.id === reward.id ? { ...r, stock: r.stock - 1 } : r))
    setRewards(updatedRewards)
    localStorage.setItem("rewards", JSON.stringify(updatedRewards))

    setSelectedReward(null)
    alert(`Successfully redeemed ${reward.name || reward.title}!`)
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
    return colors[category] || colors.lifestyle
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-lg font-semibold">Rewards Store</h1>
          <div className="flex items-center bg-green-700 rounded-full px-3 py-1">
            <Coins className="h-4 w-4 mr-1" />
            <span className="font-semibold">{user.points}</span>
          </div>
        </div>
      </div>

      {/* Rewards Grid */}
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rewards.map((reward) => (
            <Card key={reward.id} className="overflow-hidden">
              <div className="aspect-square bg-gray-100 flex items-center justify-center">
                {reward.image && reward.image !== "/placeholder.svg?height=100&width=100" ? (
                  <img
                    src={reward.image || "/placeholder.svg"}
                    alt={reward.name || reward.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Gift className="h-12 w-12 text-gray-400" />
                )}
              </div>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-base">{reward.name || reward.title}</CardTitle>
                  <Badge className={getCategoryColor(reward.category)}>{reward.category}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-3">{reward.description}</p>

                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center text-green-600 font-semibold">
                    <Coins className="h-4 w-4 mr-1" />
                    {reward.points} points
                  </div>
                  <span className="text-sm text-gray-500">Stock: {reward.stock}</span>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      className="w-full"
                      variant={user.points >= reward.points && reward.stock > 0 ? "default" : "secondary"}
                      disabled={user.points < reward.points || reward.stock <= 0}
                      onClick={() => setSelectedReward(reward)}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {user.points < reward.points
                        ? "Insufficient Points"
                        : reward.stock <= 0
                          ? "Out of Stock"
                          : "Redeem"}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Confirm Redemption</DialogTitle>
                    </DialogHeader>
                    {selectedReward && (
                      <div className="space-y-4">
                        <div className="text-center">
                          <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                            {selectedReward.image &&
                            selectedReward.image !== "/placeholder.svg?height=100&width=100" ? (
                              <img
                                src={selectedReward.image || "/placeholder.svg"}
                                alt={selectedReward.name || selectedReward.title}
                                className="w-full h-full object-cover rounded-lg"
                              />
                            ) : (
                              <Gift className="h-8 w-8 text-gray-400" />
                            )}
                          </div>
                          <h3 className="font-semibold text-lg">{selectedReward.name || selectedReward.title}</h3>
                          <p className="text-sm text-gray-600">{selectedReward.description}</p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex justify-between items-center mb-2">
                            <span>Cost:</span>
                            <span className="font-semibold text-green-600">{selectedReward.points} points</span>
                          </div>
                          <div className="flex justify-between items-center mb-2">
                            <span>Your Points:</span>
                            <span className="font-semibold">{user.points} points</span>
                          </div>
                          <div className="flex justify-between items-center border-t pt-2">
                            <span>After Redemption:</span>
                            <span className="font-semibold">{user.points - selectedReward.points} points</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1 bg-transparent"
                            onClick={() => setSelectedReward(null)}
                          >
                            Cancel
                          </Button>
                          <Button
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleRedeem(selectedReward)}
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Confirm Redeem
                          </Button>
                        </div>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
