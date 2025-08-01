"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Users, Calendar, Gift, AlertTriangle, LogOut } from "lucide-react"

export default function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    pendingReports: 0,
    totalUsers: 0,
    activeEvents: 0,
    totalRewards: 0,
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
    loadStats()
  }, [router])

  const loadStats = () => {
    const reports = JSON.parse(localStorage.getItem("reports") || "[]")
    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const events = JSON.parse(localStorage.getItem("events") || "[]")
    const rewards = JSON.parse(localStorage.getItem("rewards") || "[]")

    setStats({
      pendingReports: reports.filter((r) => r.status === "pending").length,
      totalUsers: users.length,
      activeEvents: events.filter((e) => e.status === "ongoing").length,
      totalRewards: rewards.length,
    })
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  const navigationItems = [
    {
      title: "Manage Reports",
      description: "Review and respond to citizen reports",
      icon: AlertTriangle,
      href: "/admin/reports",
      badge: stats.pendingReports > 0 ? stats.pendingReports : null,
      color: "bg-red-500",
    },
    {
      title: "Create Announcement",
      description: "Post news, alerts, and announcements",
      icon: FileText,
      href: "/admin/announcements",
      color: "bg-blue-500",
    },
    {
      title: "Manage Events",
      description: "Create and manage barangay events",
      icon: Calendar,
      href: "/admin/events",
      badge: stats.activeEvents,
      color: "bg-purple-500",
    },
    {
      title: "Manage Rewards",
      description: "Add and update reward items",
      icon: Gift,
      href: "/admin/rewards",
      color: "bg-green-500",
    },
    {
      title: "User Management",
      description: "View and manage registered users",
      icon: Users,
      href: "/admin/users",
      badge: stats.totalUsers,
      color: "bg-orange-500",
    },
  ]

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            <p className="text-sm opacity-90">Barangay San Vicente</p>
          </div>
          <Button variant="ghost" size="sm" className="text-white hover:bg-green-700" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{stats.pendingReports}</div>
              <p className="text-sm text-gray-600">Pending Reports</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalUsers}</div>
              <p className="text-sm text-gray-600">Total Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.activeEvents}</div>
              <p className="text-sm text-gray-600">Active Events</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.totalRewards}</div>
              <p className="text-sm text-gray-600">Available Rewards</p>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {navigationItems.map((item, index) => {
            const Icon = item.icon
            return (
              <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6" onClick={() => router.push(item.href)}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`${item.color} p-3 rounded-lg`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                        <p className="text-gray-600 text-sm mt-1">{item.description}</p>
                      </div>
                    </div>
                    {item.badge && <Badge className="bg-red-500 text-white">{item.badge}</Badge>}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
