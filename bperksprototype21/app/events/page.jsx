"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Calendar, MapPin, Users, Coins, Camera, Upload, Check } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BottomNavigation } from "@/components/bottom-navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

const EventCard = ({ event, user, onJoinEvent, onSubmitProof }) => {
  const hasJoined = user?.joinedEvents?.includes(event.id)
  const isOngoing = event.status === "ongoing"
  const [showProofDialog, setShowProofDialog] = useState(false)
  const [proofImage, setProofImage] = useState(null)

  const userParticipation = event.participants?.find((p) => p.userId === user?.id)
  const hasSubmittedProof = userParticipation?.status === "proof_submitted"
  const isApproved = userParticipation?.status === "approved"
  const isDenied = userParticipation?.status === "denied"

  const handleProofSubmit = async () => {
    if (!proofImage) {
      toast.error("Please select an image as proof")
      return
    }

    const imageData = await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result)
      reader.readAsDataURL(proofImage)
    })

    onSubmitProof(event.id, imageData)
    setProofImage(null)
    setShowProofDialog(false)
  }

  const getParticipationStatus = () => {
    if (!hasJoined) return null
    if (hasSubmittedProof) return "Proof Submitted - Awaiting Review"
    if (isApproved) return "Approved - Points Awarded"
    if (isDenied) return "Proof Denied"
    return "Joined - Submit Proof"
  }

  const getStatusColor = () => {
    if (isApproved) return "bg-green-100 text-green-800"
    if (isDenied) return "bg-red-100 text-red-800"
    if (hasSubmittedProof) return "bg-blue-100 text-blue-800"
    return "bg-yellow-100 text-yellow-800"
  }

  return (
    <Card className="overflow-hidden">
      {event.image ? (
        <div className="aspect-video bg-gray-100 flex items-center justify-center relative overflow-hidden">
          <img
            src={event.image || "/placeholder.svg"}
            alt={event.title || "Event image"}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="aspect-video bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">No image available</p>
          </div>
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{event.title}</CardTitle>
          <Badge className={isOngoing ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
            {event.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 mb-4 text-sm">{event.description}</p>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-700 text-sm">
            <Calendar className="h-4 w-4 mr-2" />
            {new Date(event.date).toLocaleDateString()}
          </div>
          <div className="flex items-center text-gray-700 text-sm">
            <MapPin className="h-4 w-4 mr-2" />
            {event.location}
          </div>
          <div className="flex items-center text-gray-700 text-sm">
            <Users className="h-4 w-4 mr-2" />
            {event.participants?.length || 0} participants
          </div>
          <div className="flex items-center text-green-600 font-semibold text-sm">
            <Coins className="h-4 w-4 mr-2" />
            {event.points} points
          </div>
        </div>

        {hasJoined && (
          <div className="mb-4">
            <Badge className={getStatusColor()}>{getParticipationStatus()}</Badge>
          </div>
        )}

        <div className="space-y-2">
          {!hasJoined ? (
            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              onClick={() => onJoinEvent(event.id)}
              disabled={!isOngoing}
            >
              {!isOngoing ? "Event Ended" : "Join Event"}
            </Button>
          ) : hasJoined && !hasSubmittedProof && !isApproved && !isDenied ? (
            <Dialog open={showProofDialog} onOpenChange={setShowProofDialog}>
              <DialogTrigger asChild>
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  <Upload className="h-4 w-4 mr-2" />
                  Submit Proof
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Submit Participation Proof</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-gray-600">Upload a photo as proof of your participation</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="proof-image">Upload Photo *</Label>
                    <Input
                      id="proof-image"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProofImage(e.target.files?.[0] || null)}
                      required
                    />
                  </div>

                  {proofImage && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <img
                        src={URL.createObjectURL(proofImage) || "/placeholder.svg"}
                        alt="Proof preview"
                        className="max-w-full h-auto mx-auto rounded-md"
                      />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() => setShowProofDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={handleProofSubmit}>
                      <Check className="h-4 w-4 mr-2" />
                      Submit Proof
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ) : (
            <Button className="w-full" disabled>
              {isApproved ? "Points Awarded" : hasSubmittedProof ? "Proof Under Review" : "Proof Denied"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const EventsPage = () => {
  const [user, setUser] = useState(null)
  const [events, setEvents] = useState([])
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
    loadEvents()
  }, [router])

  const loadEvents = () => {
    let storedEvents = JSON.parse(localStorage.getItem("events") || "[]")

    if (storedEvents.length === 0) {
      const defaultEvents = [
        {
          id: "1",
          title: "Community Clean-up Drive",
          description:
            "Join us for a community-wide clean-up initiative to keep our barangay beautiful and sustainable.",
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          location: "Barangay San Vicente Plaza",
          points: 50,
          status: "ongoing",
          participants: [],
          image: null,
        },
        {
          id: "2",
          title: "Health and Wellness Seminar",
          description: "Learn about health and wellness practices from medical professionals in our community.",
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          location: "Barangay Hall",
          points: 30,
          status: "ongoing",
          participants: [],
          image: null,
        },
        {
          id: "3",
          title: "Emergency Preparedness Training",
          description: "Essential training on disaster preparedness and emergency response for all residents.",
          date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
          location: "Community Center",
          points: 75,
          status: "ongoing",
          participants: [],
          image: null,
        },
      ]
      localStorage.setItem("events", JSON.stringify(defaultEvents))
      storedEvents = defaultEvents
    }

    const eventsWithDefaults = storedEvents.map((event) => ({
      ...event,
      participants: event.participants || [],
      status: event.status || "ongoing",
    }))

    const sortedEvents = eventsWithDefaults.sort((a, b) => {
      if (a.status === "ongoing" && b.status !== "ongoing") return -1
      if (a.status !== "ongoing" && b.status === "ongoing") return 1
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })
    setEvents(sortedEvents)
  }

  const handleJoinEvent = (eventId) => {
    if (!user) {
      toast.error("You must be logged in to join events.")
      router.push("/")
      return
    }

    const updatedEvents = events.map((event) => {
      if (event.id === eventId) {
        if (event.participants.some((p) => p.userId === user.id)) {
          toast.info("You have already joined this event.")
          return event
        }
        return {
          ...event,
          participants: [
            ...(event.participants || []),
            {
              userId: user.id,
              username: user.username,
              status: "joined",
              joinedDate: new Date().toISOString(),
            },
          ],
        }
      }
      return event
    })
    setEvents(updatedEvents)
    localStorage.setItem("events", JSON.stringify(updatedEvents))

    const updatedCurrentUser = {
      ...user,
      joinedEvents: [...(user.joinedEvents || []), eventId],
    }
    setUser(updatedCurrentUser)
    localStorage.setItem("currentUser", JSON.stringify(updatedCurrentUser))

    const allUsers = JSON.parse(localStorage.getItem("users") || "[]")
    const updatedAllUsers = allUsers.map((u) => (u.id === user.id ? updatedCurrentUser : u))
    localStorage.setItem("users", JSON.stringify(updatedAllUsers))

    toast.success("Successfully joined the event!")
    loadEvents()
  }

  const handleSubmitProof = (eventId, proofImage) => {
    const updatedEvents = events.map((event) => {
      if (event.id === eventId) {
        return {
          ...event,
          participants: event.participants.map((p) =>
            p.userId === user.id
              ? {
                  ...p,
                  status: "proof_submitted",
                  proof: proofImage,
                  proofType: "image",
                  proofSubmittedDate: new Date().toISOString(),
                }
              : p,
          ),
        }
      }
      return event
    })

    setEvents(updatedEvents)
    localStorage.setItem("events", JSON.stringify(updatedEvents))
    toast.success("Proof submitted successfully! Awaiting admin review.")
    loadEvents()
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <h1 className="text-lg font-semibold text-center">Available Events</h1>
      </div>

      <div className="container mx-auto py-8 px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="p-6 text-center text-gray-500">No events available yet.</CardContent>
            </Card>
          ) : (
            events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                user={user}
                onJoinEvent={handleJoinEvent}
                onSubmitProof={handleSubmitProof}
              />
            ))
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}

export default EventsPage
