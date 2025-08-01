"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, Coins, LogOut } from "lucide-react"
import { BottomNavigation } from "@/components/bottom-navigation"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const currentUserString = localStorage.getItem("currentUser")
    if (!currentUserString) {
      router.push("/")
      return
    }

    let userData = JSON.parse(currentUserString)

    if (userData.isAdmin) {
      router.push("/admin")
      return
    }

    // --- Data Migration for Verification Codes ---
    // Ensure all redeemed transactions have a verification code
    if (userData.transactions && userData.transactions.length > 0) {
      const updatedTransactions = userData.transactions.map((transaction) => {
        if (transaction.type === "redeemed" && !transaction.verificationCode) {
          return {
            ...transaction,
            verificationCode: Math.random().toString(36).substring(2, 10).toUpperCase(), // Generate new code
          }
        }
        return transaction
      })
      userData = { ...userData, transactions: updatedTransactions }
      // Update currentUser in localStorage with migrated data
      localStorage.setItem("currentUser", JSON.stringify(userData))

      // Also update the main 'users' array in localStorage
      const allUsers = JSON.parse(localStorage.getItem("users") || "[]")
      const updatedAllUsers = allUsers.map((u) => (u.id === userData.id ? userData : u))
      localStorage.setItem("users", JSON.stringify(updatedAllUsers))
    }
    // --- End Data Migration ---

    setUser(userData)

    // Load notifications
    const announcements = JSON.parse(localStorage.getItem("announcements") || "[]")
    const events = JSON.parse(localStorage.getItem("events") || "[]")
    const news = JSON.parse(localStorage.getItem("news") || "[]")

    const allNotifications = [
      ...announcements.map((a) => ({ ...a, type: "announcement", read: false, id: a.id })),
      ...events.map((e) => ({ ...e, type: "event", read: false, id: e.id })),
      ...news.map((n) => ({ ...n, type: "news", read: false, id: n.id })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    setNotifications(allNotifications)
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  const handleNotificationClick = (notificationIndex) => {
    // Mark notification as read
    const updatedNotifications = [...notifications]
    updatedNotifications[notificationIndex] = {
      ...updatedNotifications[notificationIndex],
      read: true,
    }
    setNotifications(updatedNotifications)

    // Update localStorage based on notification type
    const notification = updatedNotifications[notificationIndex]
    if (notification.type === "announcement") {
      const announcements = JSON.parse(localStorage.getItem("announcements") || "[]")
      const updatedAnnouncements = announcements.map((a) => (a.id === notification.id ? { ...a, read: true } : a))
      localStorage.setItem("announcements", JSON.stringify(updatedAnnouncements))
    } else if (notification.type === "news") {
      const news = JSON.parse(localStorage.getItem("news") || "[]")
      const updatedNews = news.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
      localStorage.setItem("news", JSON.stringify(updatedNews))
    } else if (notification.type === "event") {
      const events = JSON.parse(localStorage.getItem("events") || "[]")
      const updatedEvents = events.map((e) => (e.id === notification.id ? { ...e, read: true } : e))
      localStorage.setItem("events", JSON.stringify(updatedEvents))
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-green-700"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="h-5 w-5" />
            {notifications.filter((n) => !n.read).length > 0 && (
              <Badge className="ml-1 bg-red-500 text-white text-xs">
                {notifications.filter((n) => !n.read).length}
              </Badge>
            )}
          </Button>
          <h1 className="text-lg font-semibold">Welcome, {user.name}</h1>
          <Button variant="ghost" size="sm" className="text-white hover:bg-green-700" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <div className="bg-white border-b shadow-sm max-h-60 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-4 text-gray-500 text-center">No notifications</p>
          ) : (
            notifications.map((notification, index) => (
              <div
                key={index}
                className={`p-3 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                  notification.read ? "opacity-60" : ""
                }`}
                onClick={() => handleNotificationClick(index)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{notification.title}</p>
                      {!notification.read && <div className="w-2 h-2 bg-blue-500 rounded-full"></div>}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{notification.description}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {notification.type}
                  </Badge>
                </div>
                <p className="text-xs text-gray-400 mt-2">{new Date(notification.date).toLocaleDateString()}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Points Section */}
      <div className="p-4">
        <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
          <CardHeader className="text-center pb-2">
            <CardTitle className="flex items-center justify-center gap-2">
              <Coins className="h-6 w-6" />
              Your Points
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold">{user.points || 0}</div>
            <p className="text-sm opacity-90 mt-1">B-Perks Points</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <div className="px-4">
        <h2 className="text-lg font-semibold mb-3">Transaction History</h2>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {!user.transactions || user.transactions.length === 0 ? (
            <Card>
              <CardContent className="p-4 text-center text-gray-500">
                No transactions yet. Join events to earn points!
              </CardContent>
            </Card>
          ) : (
            user.transactions
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((transaction, index) => (
                <Dialog key={index}>
                  <DialogTrigger asChild>
                    <Card className="cursor-pointer hover:bg-gray-50">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">{transaction.description}</p>
                            <p className="text-sm text-gray-600">{new Date(transaction.date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p
                              className={`font-semibold ${transaction.type === "earned" ? "text-green-600" : "text-red-600"}`}
                            >
                              {transaction.type === "earned" ? "+" : "-"}
                              {transaction.points}
                            </p>
                            <p className="text-xs text-gray-500">{transaction.type}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Transaction Details</DialogTitle>
                      <DialogDescription>Detailed information about your transaction.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Description:</span>
                        <span>{transaction.description}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Points:</span>
                        <span
                          className={`font-semibold ${transaction.type === "earned" ? "text-green-600" : "text-red-600"}`}
                        >
                          {transaction.type === "earned" ? "+" : "-"}
                          {transaction.points}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Type:</span>
                        <Badge variant="outline">{transaction.type}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Date:</span>
                        <span>{new Date(transaction.date).toLocaleString()}</span>
                      </div>
                      {transaction.type === "redeemed" && (
                        <div className="bg-blue-50 p-3 rounded-md text-center">
                          <p className="font-medium text-blue-800">Verification Code:</p>
                          <p className="text-2xl font-bold text-blue-600 tracking-widest">
                            {transaction.verificationCode}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">Present this code to the admin for claiming.</p>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              ))
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
