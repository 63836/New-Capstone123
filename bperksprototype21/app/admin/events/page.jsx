"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ArrowLeft, Plus, Calendar, MapPin, Users, Coins, Eye, Check, X, Upload } from "lucide-react"

import dynamic from "next/dynamic"

// Dynamically import map components
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false })

export default function AdminEvents() {
  const [user, setUser] = useState(null)
  const [events, setEvents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [selectedParticipant, setSelectedParticipant] = useState(null)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    coordinates: null,
    points: "",
    image: null,
  })
  const router = useRouter()

  const [showMapSelector, setShowMapSelector] = useState(false)
  const [mapCenter, setMapCenter] = useState([16.3953, 120.5969])
  const [selectedCoordinates, setSelectedCoordinates] = useState(null)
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
    if (!userData.isAdmin) {
      router.push("/dashboard")
      return
    }

    setUser(userData)
    loadEvents()
  }, [router])

  const loadEvents = () => {
    let storedEvents = JSON.parse(localStorage.getItem("events") || "[]")

    // Data Migration/Initialization for Health and Wellness Seminar Image
    const healthWellnessSeminarTitle = "Health and Wellness Seminar"
    const healthWellnessSeminarImage = "/images/health-wellness-seminar.png"

    const healthWellnessEvent = storedEvents.find((event) => event.title === healthWellnessSeminarTitle)

    if (healthWellnessEvent) {
      healthWellnessEvent.image = healthWellnessSeminarImage
      storedEvents = storedEvents.map((event) =>
        event.title === healthWellnessSeminarTitle ? healthWellnessEvent : event,
      )
    } else {
      const defaultHealthWellnessEvent = {
        id: Date.now().toString(),
        title: healthWellnessSeminarTitle,
        description: "A seminar focused on improving physical and mental well-being.",
        date: "2025-04-16",
        location: "Barangay Hall",
        points: 50,
        image: healthWellnessSeminarImage,
        participants: [],
        status: "ongoing",
        createdDate: new Date().toISOString(),
      }
      storedEvents.push(defaultHealthWellnessEvent)
    }

    setEvents(storedEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
    localStorage.setItem("events", JSON.stringify(storedEvents))
  }

  const handleMapClick = (e) => {
    const { lat, lng } = e.latlng
    setSelectedCoordinates({ lat, lng })
    setFormData({ ...formData, coordinates: { lat, lng } })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.title || !formData.description || !formData.date || !formData.location || !formData.points) {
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
      imageData = events.find((e) => e.id === editingId)?.image || null
    }

    const newEvent = {
      id: editingId || Date.now().toString(),
      ...formData,
      points: Number.parseInt(formData.points),
      image: imageData,
      coordinates: formData.coordinates || {
        lat: 16.3953 + (Math.random() - 0.5) * 0.01,
        lng: 120.5969 + (Math.random() - 0.5) * 0.01,
      },
      participants: editingId ? events.find((e) => e.id === editingId)?.participants || [] : [],
      status: "ongoing",
      createdDate: editingId ? events.find((e) => e.id === editingId)?.createdDate : new Date().toISOString(),
    }

    let updatedEvents
    if (editingId) {
      updatedEvents = events.map((event) => (event.id === editingId ? newEvent : event))
    } else {
      updatedEvents = [...events, newEvent]
    }

    setEvents(updatedEvents)
    localStorage.setItem("events", JSON.stringify(updatedEvents))

    // Reset form
    setFormData({
      title: "",
      description: "",
      date: "",
      location: "",
      coordinates: null,
      points: "",
      image: null,
    })
    setSelectedCoordinates(null)
    setShowMapSelector(false)
    setShowForm(false)
    setEditingId(null)
  }

  const handleEdit = (event) => {
    setFormData({
      title: event.title,
      description: event.description,
      date: event.date,
      location: event.location,
      coordinates: event.coordinates || null,
      points: event.points.toString(),
      image: null,
    })
    setSelectedCoordinates(event.coordinates || null)
    setEditingId(event.id)
    setShowForm(true)
  }

  const handleEndEvent = (eventId) => {
    if (!confirm("Are you sure you want to end this event?")) return

    const updatedEvents = events.map((event) =>
      event.id === eventId ? { ...event, status: "ended", endedDate: new Date().toISOString() } : event,
    )

    setEvents(updatedEvents)
    localStorage.setItem("events", JSON.stringify(updatedEvents))

    setTimeout(() => {
      const finalEvents = JSON.parse(localStorage.getItem("events") || "[]")
      const filteredEvents = finalEvents.filter((e) => e.id !== eventId)
      localStorage.setItem("events", JSON.stringify(filteredEvents))
      loadEvents()
    }, 1000)
  }

  const handleGrantPoints = (eventId, participantUserId, points) => {
    const updatedEvents = events.map((event) => {
      if (event.id === eventId) {
        return {
          ...event,
          participants: event.participants.map((p) =>
            p.userId === participantUserId ? { ...p, status: "approved", approvedDate: new Date().toISOString() } : p,
          ),
        }
      }
      return event
    })

    setEvents(updatedEvents)
    localStorage.setItem("events", JSON.stringify(updatedEvents))

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const updatedUsers = users.map((user) => {
      if (user.id === participantUserId) {
        return {
          ...user,
          points: (user.points || 0) + points,
          transactions: [
            ...(user.transactions || []),
            {
              description: `Event participation: ${events.find((e) => e.id === eventId)?.title}`,
              points: points,
              type: "earned",
              date: new Date().toISOString(),
            },
          ],
        }
      }
      return user
    })

    localStorage.setItem("users", JSON.stringify(updatedUsers))

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    if (currentUser.id === participantUserId) {
      const updatedCurrentUser = updatedUsers.find((u) => u.id === participantUserId)
      localStorage.setItem("currentUser", JSON.stringify(updatedCurrentUser))
    }

    setSelectedParticipant(null)
    alert("Points granted successfully!")
  }

  const handleDenyPoints = (eventId, participantUserId) => {
    const updatedEvents = events.map((event) => {
      if (event.id === eventId) {
        return {
          ...event,
          participants: event.participants.map((p) =>
            p.userId === participantUserId ? { ...p, status: "denied", deniedDate: new Date().toISOString() } : p,
          ),
        }
      }
      return event
    })

    setEvents(updatedEvents)
    localStorage.setItem("events", JSON.stringify(updatedEvents))
    setSelectedParticipant(null)
    alert("Participation denied.")
  }

  const setParticipantStatus = (eventId, participantId, status) => {
    const next = events.map((ev) =>
      ev.id === eventId
        ? {
            ...ev,
            participants: ev.participants.map((p) => (p.id === participantId ? { ...p, status } : p)),
          }
        : ev,
    )
    updateEvents(next)
  }

  const updateEvents = (next) => {
    setEvents(next)
    localStorage.setItem("events", JSON.stringify(next))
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
          <h1 className="text-lg font-semibold">Manage Events</h1>
        </div>
      </div>

      <div className="p-4">
        {/* Create Button */}
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="mb-6 bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Create New Event
          </Button>
        )}

        {/* Form */}
        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Event" : "Create New Event"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter event title..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter event description..."
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Event Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="points">Points Reward *</Label>
                    <Input
                      id="points"
                      type="number"
                      value={formData.points}
                      onChange={(e) => setFormData({ ...formData, points: e.target.value })}
                      placeholder="Points to award"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Event location..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Event Location on Map</Label>
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowMapSelector(!showMapSelector)}
                      className="w-full"
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      {selectedCoordinates ? "Update Location on Map" : "Set Location on Map"}
                    </Button>

                    {selectedCoordinates && (
                      <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        <strong>Selected coordinates:</strong>
                        <br />
                        Latitude: {selectedCoordinates.lat.toFixed(6)}
                        <br />
                        Longitude: {selectedCoordinates.lng.toFixed(6)}
                      </div>
                    )}

                    {showMapSelector && isClient && (
                      <div className="border rounded-lg overflow-hidden">
                        <div className="h-64 w-full">
                          <MapContainer
                            center={
                              selectedCoordinates ? [selectedCoordinates.lat, selectedCoordinates.lng] : mapCenter
                            }
                            zoom={16}
                            scrollWheelZoom={true}
                            className="h-full w-full"
                            eventHandlers={{
                              click: handleMapClick,
                            }}
                          >
                            <TileLayer
                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            />
                            {selectedCoordinates && (
                              <Marker position={[selectedCoordinates.lat, selectedCoordinates.lng]} />
                            )}
                          </MapContainer>
                        </div>
                        <div className="p-2 bg-gray-50 text-sm text-gray-600">
                          Click anywhere on the map to set the event location
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">Event Photo</Label>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                  />
                  {editingId && !formData.image && events.find((e) => e.id === editingId)?.image && (
                    <div className="mt-2 w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                      <img
                        src={events.find((e) => e.id === editingId)?.image || "/placeholder.svg"}
                        alt="Current event image"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {formData.image && (
                    <div className="mt-2 w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                      <img
                        src={URL.createObjectURL(formData.image) || "/placeholder.svg"}
                        alt="New event image preview"
                        className="w-full h-full object-cover"
                      />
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
                        date: "",
                        location: "",
                        coordinates: null,
                        points: "",
                        image: null,
                      })
                      setSelectedCoordinates(null)
                      setShowMapSelector(false)
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    {editingId ? "Update Event" : "Create Event"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Events List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">All Events</h2>
          {events.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center text-gray-500">No events created yet.</CardContent>
            </Card>
          ) : (
            events.map((event) => (
              <Card key={event.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{event.title}</CardTitle>
                    <div className="flex gap-2">
                      <Badge
                        className={
                          event.status === "ongoing" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                        }
                      >
                        {event.status}
                      </Badge>
                      <Badge className="bg-blue-100 text-blue-800">
                        <Coins className="h-3 w-3 mr-1" />
                        {event.points} pts
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{event.description}</p>

                  {event.image && (
                    <div className="mb-4">
                      <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
                        <img
                          src={event.image || "/placeholder.svg"}
                          alt="Event image"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-2" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="h-4 w-4 mr-2" />
                      {event.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Users className="h-4 w-4 mr-2" />
                      {event.participants?.length || 0} participants
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {event.status === "ongoing" && (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleEdit(event)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleEndEvent(event.id)}>
                          End Event
                        </Button>
                      </>
                    )}

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" onClick={() => setSelectedEvent(event)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View Participants
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Participants - {event.title}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          {!event.participants || event.participants.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">No participants yet.</p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Pending participants first */}
                              {event.participants
                                .filter((p) => p.status === "proof_submitted")
                                .map((participant, index) => (
                                  <Card key={`pending-${index}`} className="border-blue-200 bg-blue-50">
                                    <CardContent className="p-4">
                                      <div className="space-y-3">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <p className="font-medium text-lg">{participant.username}</p>
                                            <Badge className="bg-blue-100 text-blue-800">Awaiting Review</Badge>
                                          </div>
                                          <Dialog>
                                            <DialogTrigger asChild>
                                              <Button size="sm" onClick={() => setSelectedParticipant(participant)}>
                                                Review Proof
                                              </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-md">
                                              <DialogHeader>
                                                <DialogTitle>Review Participation Proof</DialogTitle>
                                              </DialogHeader>
                                              <div className="space-y-4">
                                                <div className="text-center">
                                                  <p className="font-medium">{participant.username}</p>
                                                  <p className="text-sm text-gray-600">Event: {event.title}</p>
                                                </div>

                                                <div className="bg-gray-50 p-4 rounded-lg text-center">
                                                  {participant.proofType === "image" && participant.proof ? (
                                                    <img
                                                      src={participant.proof || "/placeholder.svg"}
                                                      alt="Proof"
                                                      className="max-w-full h-auto mx-auto rounded-md max-h-64"
                                                    />
                                                  ) : (
                                                    <>
                                                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                                      <p className="text-sm font-medium">{participant.proof}</p>
                                                      <p className="text-xs text-gray-500">{participant.proofType}</p>
                                                    </>
                                                  )}
                                                </div>

                                                <div className="bg-blue-50 p-4 rounded-lg">
                                                  <p className="text-sm font-medium text-blue-800">Points to Award:</p>
                                                  <p className="text-lg font-bold text-blue-600">
                                                    {event.points} points
                                                  </p>
                                                </div>

                                                <div className="flex gap-2">
                                                  <Button
                                                    variant="destructive"
                                                    className="flex-1"
                                                    onClick={() => handleDenyPoints(event.id, participant.userId)}
                                                  >
                                                    <X className="h-4 w-4 mr-2" />
                                                    Deny
                                                  </Button>
                                                  <Button
                                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                                    onClick={() =>
                                                      handleGrantPoints(event.id, participant.userId, event.points)
                                                    }
                                                  >
                                                    <Check className="h-4 w-4 mr-2" />
                                                    Grant Points
                                                  </Button>
                                                </div>
                                              </div>
                                            </DialogContent>
                                          </Dialog>
                                        </div>

                                        {participant.proof && (
                                          <div className="bg-white p-3 rounded border">
                                            <p className="text-sm text-gray-600 mb-1">
                                              <strong>Proof submitted:</strong> {participant.proofType}
                                            </p>
                                            {participant.proofType === "image" ? (
                                              <div className="w-full h-24 bg-gray-100 rounded overflow-hidden">
                                                <img
                                                  src={participant.proof || "/placeholder.svg"}
                                                  alt="Proof thumbnail"
                                                  className="w-full h-full object-cover"
                                                />
                                              </div>
                                            ) : (
                                              <p className="text-xs text-gray-500 truncate">{participant.proof}</p>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}

                              {/* Processed participants */}
                              {event.participants
                                .filter((p) => p.status !== "proof_submitted")
                                .map((participant, index) => (
                                  <Card key={`processed-${index}`} className="opacity-75">
                                    <CardContent className="p-4">
                                      <div className="space-y-3">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <p className="font-medium text-lg">{participant.username}</p>
                                            <Badge
                                              className={
                                                participant.status === "approved"
                                                  ? "bg-green-100 text-green-800"
                                                  : participant.status === "denied"
                                                    ? "bg-red-100 text-red-800"
                                                    : "bg-yellow-100 text-yellow-800"
                                              }
                                            >
                                              {participant.status === "approved"
                                                ? "Approved"
                                                : participant.status === "denied"
                                                  ? "Denied"
                                                  : participant.status.replace("_", " ").toUpperCase()}
                                            </Badge>
                                          </div>
                                          {(participant.approvedDate || participant.deniedDate) && (
                                            <p className="text-xs text-gray-500">
                                              {participant.status === "approved" ? "Approved" : "Denied"} on{" "}
                                              {new Date(
                                                participant.approvedDate || participant.deniedDate,
                                              ).toLocaleDateString()}
                                            </p>
                                          )}
                                        </div>

                                        {participant.proof && (
                                          <div className="bg-white p-3 rounded border">
                                            <p className="text-sm text-gray-600 mb-1">
                                              <strong>Proof submitted:</strong> {participant.proofType}
                                            </p>
                                            {participant.proofType === "image" ? (
                                              <div className="w-full h-24 bg-gray-100 rounded overflow-hidden">
                                                <img
                                                  src={participant.proof || "/placeholder.svg"}
                                                  alt="Proof thumbnail"
                                                  className="w-full h-full object-cover"
                                                />
                                              </div>
                                            ) : (
                                              <p className="text-xs text-gray-500 truncate">{participant.proof}</p>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
