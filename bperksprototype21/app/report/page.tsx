"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import { AlertTriangle, CheckCircle, MapPin } from "lucide-react"
import { BottomNavigation } from "@/components/bottom-navigation"

// Dynamically import the entire map component to avoid SSR issues
const MapComponent = dynamic(() => import("./map-component"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
        <p className="text-sm text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
})

export default function ReportPage() {
  const [user, setUser] = useState(null)
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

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
  }, [router])

  const handleLocationSelect = useCallback((latlng) => {
    setLocation(latlng)
  }, [])

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault()
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please log in to submit a report.",
          variant: "destructive",
        })
        return
      }

      if (!title || !category || !description || !location) {
        toast({
          title: "Missing Information",
          description: "Please fill in all fields and select a location on the map.",
          variant: "destructive",
        })
        return
      }

      setIsSubmitting(true)

      const newReport = {
        id: Date.now().toString(),
        title,
        category,
        description,
        coordinates: location,
        status: "pending",
        reportedBy: user.username,
        userId: user.id,
        date: new Date().toISOString(),
      }

      const existingReports = JSON.parse(localStorage.getItem("reports") || "[]")
      const updatedReports = [...existingReports, newReport]
      localStorage.setItem("reports", JSON.stringify(updatedReports))

      setTimeout(() => {
        setIsSubmitting(false)
        toast({
          title: "Report Submitted!",
          description: "Your report has been successfully submitted.",
          variant: "default",
        })
        // Clear form
        setTitle("")
        setCategory("")
        setDescription("")
        setLocation(null)
        router.push("/map")
      }, 1500)
    },
    [title, category, description, location, user, router],
  )

  if (!user || !isClient) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Report an Issue</h1>
          <AlertTriangle className="h-6 w-6" />
        </div>
      </div>

      <div className="p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Issue Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Pothole on Main Street"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="road-hazard">Road Hazard</SelectItem>
                    <SelectItem value="drainage-issue">Drainage Issue</SelectItem>
                    <SelectItem value="waste-management">Waste Management</SelectItem>
                    <SelectItem value="public-safety">Public Safety</SelectItem>
                    <SelectItem value="infrastructure">Infrastructure</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Provide more details about the issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location on Map
                </Label>
                <p className="text-sm text-gray-600 mb-2">
                  Click anywhere on the map to select the location of the issue
                </p>
                <div className="w-full h-64 rounded-lg overflow-hidden border-2 border-gray-200 relative bg-gray-100">
                  <MapComponent onLocationSelect={handleLocationSelect} selectedLocation={location} />
                </div>
                {location && (
                  <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <p className="text-sm text-green-800 font-medium">Location Selected</p>
                    </div>
                    <p className="text-xs text-green-700 mt-1">
                      Coordinates: {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                    </p>
                  </div>
                )}
                {!location && (
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      <p className="text-sm text-amber-800 font-medium">Location Required</p>
                    </div>
                    <p className="text-xs text-amber-700 mt-1">
                      Please click on the map to select where the issue is located
                    </p>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting || !location}>
                {isSubmitting ? (
                  <>
                    <span className="animate-spin mr-2">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                      </svg>
                    </span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Submit Report
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  )
}
