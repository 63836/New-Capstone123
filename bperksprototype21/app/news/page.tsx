"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Filter, AlertTriangle, Info } from "lucide-react"
import { BottomNavigation } from "@/components/bottom-navigation"

export default function NewsPage() {
  const [user, setUser] = useState(null)
  const [news, setNews] = useState([])
  const [filteredNews, setFilteredNews] = useState([])
  const [filterType, setFilterType] = useState("all")
  const [filterDate, setFilterDate] = useState("all")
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
    loadNews()
  }, [router])

  const loadNews = () => {
    const defaultNews = [
      {
        id: "1",
        title: "New Waste Segregation Program",
        description:
          "Starting next week, all households must properly segregate their waste. Biodegradable and non-biodegradable waste should be separated.",
        type: "announcement",
        date: "2024-01-15",
        author: "Barangay Captain",
      },
      {
        id: "2",
        title: "Road Closure Advisory",
        description: "Main Street will be closed for repairs from January 20-25. Please use alternative routes.",
        type: "alert",
        date: "2024-01-18",
        author: "Barangay Secretary",
      },
      {
        id: "3",
        title: "Community Garden Project Launch",
        description:
          "We are excited to announce the launch of our community garden project. Residents can now apply for garden plots.",
        type: "news",
        date: "2024-01-10",
        author: "Barangay Council",
      },
      {
        id: "4",
        title: "Water Interruption Notice",
        description: "Water supply will be interrupted on January 22 from 8 AM to 5 PM for maintenance work.",
        type: "alert",
        date: "2024-01-19",
        author: "Water District",
      },
      {
        id: "5",
        title: "Senior Citizens Benefits Update",
        description:
          "New benefits and services are now available for senior citizens. Visit the barangay hall for more information.",
        type: "announcement",
        date: "2023-12-28",
        author: "Barangay Captain",
      },
    ]

    const storedNews = JSON.parse(localStorage.getItem("news") || JSON.stringify(defaultNews))
    if (storedNews.length === 0) {
      localStorage.setItem("news", JSON.stringify(defaultNews))
      setNews(defaultNews)
      setFilteredNews(defaultNews)
    } else {
      setNews(storedNews)
      setFilteredNews(storedNews)
    }
  }

  useEffect(() => {
    filterNews()
  }, [filterType, filterDate, news])

  const filterNews = () => {
    let filtered = [...news]

    // Filter by type
    if (filterType !== "all") {
      filtered = filtered.filter((item) => item.type === filterType)
    }

    // Filter by date
    if (filterDate !== "all") {
      const now = new Date()
      const filterDate_ms = {
        week: now.getTime() - 7 * 24 * 60 * 60 * 1000,
        month: now.getTime() - 30 * 24 * 60 * 60 * 1000,
        year: now.getTime() - 365 * 24 * 60 * 60 * 1000,
      }

      if (filterDate_ms[filterDate]) {
        filtered = filtered.filter((item) => new Date(item.date).getTime() >= filterDate_ms[filterDate])
      }
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    setFilteredNews(filtered)
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case "alert":
        return <AlertTriangle className="h-4 w-4" />
      case "announcement":
        return <Info className="h-4 w-4" />
      default:
        return <Info className="h-4 w-4" />
    }
  }

  const getTypeBadge = (type) => {
    const styles = {
      alert: "bg-red-100 text-red-800",
      announcement: "bg-blue-100 text-blue-800",
      news: "bg-green-100 text-green-800",
    }
    return styles[type] || styles.news
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <h1 className="text-lg font-semibold text-center">News & Alerts</h1>
      </div>

      {/* Filters */}
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Type</label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="news">News</SelectItem>
                    <SelectItem value="announcement">Announcements</SelectItem>
                    <SelectItem value="alert">Alerts</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Date</label>
                <Select value={filterDate} onValueChange={setFilterDate}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="week">Past Week</SelectItem>
                    <SelectItem value="month">Past Month</SelectItem>
                    <SelectItem value="year">Past Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* News List */}
      <div className="px-4 space-y-4">
        {filteredNews.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center text-gray-500">
              No news or alerts found with the current filters.
            </CardContent>
          </Card>
        ) : (
          filteredNews.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg flex items-start gap-2">
                    {getTypeIcon(item.type)}
                    <span>{item.title}</span>
                  </CardTitle>
                  <Badge className={getTypeBadge(item.type)}>
                    {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{item.description}</p>

                <div className="flex justify-between items-center text-sm text-gray-500">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {new Date(item.date).toLocaleDateString()}
                  </div>
                  <span>By: {item.author}</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <BottomNavigation />
    </div>
  )
}
