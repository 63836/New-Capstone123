"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Users, Search, Coins, Calendar, Phone } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function AdminUsers() {
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState(null) // State for selected user details
  const [selectedTransaction, setSelectedTransaction] = useState(null) // State for selected transaction details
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
    loadUsers()
  }, [router])

  const loadUsers = () => {
    let storedUsers = JSON.parse(localStorage.getItem("users") || "[]")

    // --- Data Migration for Verification Codes ---
    // Ensure all redeemed transactions have a verification code
    storedUsers = storedUsers.map((user) => {
      if (user.transactions && user.transactions.length > 0) {
        const updatedTransactions = user.transactions.map((transaction) => {
          if (transaction.type === "redeemed" && !transaction.verificationCode) {
            return {
              ...transaction,
              verificationCode: Math.random().toString(36).substring(2, 10).toUpperCase(), // Generate new code
            }
          }
          return transaction
        })
        return { ...user, transactions: updatedTransactions }
      }
      return user
    })
    // Update the main 'users' array in localStorage with migrated data
    localStorage.setItem("users", JSON.stringify(storedUsers))
    // --- End Data Migration ---

    setUsers(storedUsers)
    setFilteredUsers(storedUsers)
  }

  useEffect(() => {
    if (searchTerm) {
      const filtered = users.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.number.includes(searchTerm),
      )
      setFilteredUsers(filtered)
    } else {
      setFilteredUsers(users)
    }
  }, [searchTerm, users])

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
          <h1 className="text-lg font-semibold">User Management</h1>
        </div>
      </div>

      <div className="p-4">
        {/* Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search users by name, username, or phone number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{users.length}</div>
              <p className="text-sm text-gray-600">Total Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Coins className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{users.reduce((total, user) => total + (user.points || 0), 0)}</div>
              <p className="text-sm text-gray-600">Total Points Distributed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {users.filter((user) => user.joinedEvents && user.joinedEvents.length > 0).length}
              </div>
              <p className="text-sm text-gray-600">Active Participants</p>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Users</h2>
          {filteredUsers.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">
                {searchTerm ? "No users found matching your search." : "No users registered yet."}
              </CardContent>
            </Card>
          ) : (
            filteredUsers.map((userData) => (
              <Dialog key={userData.id}>
                <DialogTrigger asChild>
                  <Card className="cursor-pointer hover:bg-gray-50">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{userData.name}</CardTitle>
                        <Badge className="bg-blue-100 text-blue-800">
                          <Coins className="h-3 w-3 mr-1" />
                          {userData.points || 0} pts
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm">
                        <span className="font-medium w-20">Username:</span>
                        <span className="text-gray-600">{userData.username}</span>
                      </div>
                      <div className="flex items-center text-sm mt-1">
                        <Phone className="h-4 w-4 mr-2" />
                        <span className="text-gray-600">{userData.number}</span>
                      </div>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>User Details: {userData.name}</DialogTitle>
                    <DialogDescription>Comprehensive information about {userData.name}.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center text-sm">
                          <span className="font-medium w-20">Username:</span>
                          <span className="text-gray-600">{userData.username}</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <span className="font-medium w-20">Age:</span>
                          <span className="text-gray-600">{userData.age} years old</span>
                        </div>
                        <div className="flex items-center text-sm">
                          <Phone className="h-4 w-4 mr-2" />
                          <span className="text-gray-600">{userData.number}</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm">
                          <span className="font-medium w-24">Events Joined:</span>
                          <Badge variant="outline">{userData.joinedEvents ? userData.joinedEvents.length : 0}</Badge>
                        </div>
                        <div className="flex items-center text-sm">
                          <span className="font-medium w-24">Total Points:</span>
                          <Badge className="bg-blue-100 text-blue-800">
                            <Coins className="h-3 w-3 mr-1" />
                            {userData.points || 0} pts
                          </Badge>
                        </div>
                        <div className="flex items-center text-sm">
                          <span className="font-medium w-24">Registered:</span>
                          <span className="text-gray-600 text-xs">
                            {userData.id ? new Date(Number.parseInt(userData.id)).toLocaleDateString() : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {userData.transactions && userData.transactions.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-medium text-sm mb-2">Recent Transactions:</h4>
                        <div className="space-y-2">
                          {userData.transactions.map((transaction, index) => (
                            <Dialog key={index}>
                              <DialogTrigger asChild>
                                <Card className="cursor-pointer hover:bg-gray-50">
                                  <CardContent className="p-3">
                                    <div className="flex justify-between items-center text-xs">
                                      <span>{transaction.description}</span>
                                      <span
                                        className={`font-medium ${transaction.type === "earned" ? "text-green-600" : "text-red-600"}`}
                                      >
                                        {transaction.type === "earned" ? "+" : "-"}
                                        {transaction.points}
                                      </span>
                                    </div>
                                  </CardContent>
                                </Card>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Transaction Details</DialogTitle>
                                  <DialogDescription>Detailed information about this transaction.</DialogDescription>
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
                                      <p className="text-xs text-gray-600 mt-1">
                                        Present this code to the admin for claiming.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </DialogContent>
                            </Dialog>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
