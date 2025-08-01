"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"
import { BottomNavigation } from "@/components/bottom-navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  ChevronDown,
  ChevronUp,
  MapIcon,
  Satellite,
  Mountain,
  AlertTriangle,
  Calendar,
  Shield,
  Layers,
} from "lucide-react"

// Dynamically import map components to avoid SSR issues
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false })
const Popup = dynamic(() => import("react-leaflet").then((mod) => mod.Popup), { ssr: false })
const Circle = dynamic(() => import("react-leaflet").then((mod) => mod.Circle), { ssr: false })

// Create custom icons that match the legend colors
// const createReportIcon = (status) => {
//   const colors = {
//     pending: "#f59e0b", // Yellow - matches legend
//     in_progress: "#3b82f6", // Blue - matches legend
//     resolved: "#10b981", // Green - matches legend
//   }

//   const color = colors[status] || colors.pending

//   return L.divIcon({
//     className: "custom-marker",
//     html: `<div style="
//       width: 20px;
//       height: 20px;
//       background-color: ${color};
//       border: 2px solid white;
//       border-radius: 50%;
//       box-shadow: 0 2px 4px rgba(0,0,0,0.3);
//     "></div>`,
//     iconSize: [24, 24],
//     iconAnchor: [12, 12],
//     popupAnchor: [0, -12],
//   })
// }

// const createEventIcon = () => {
//   return L.divIcon({
//     className: "custom-event-marker",
//     html: `<div style="
//       width: 24px;
//       height: 24px;
//       background-color: #8b5cf6;
//       border: 2px solid white;
//       border-radius: 50%;
//       box-shadow: 0 2px 4px rgba(0,0,0,0.3);
//       display: flex;
//       align-items: center;
//       justify-content: center;
//     ">
//       <svg width="12" height="12" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2">
//         <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
//         <line x1="16" y1="2" x2="16" y2="6"/>
//         <line x1="8" y1="2" x2="8" y2="6"/>
//         <line x1="3" y1="10" x2="21" y2="10"/>
//       </svg>
//     </div>`,
//     iconSize: [28, 28],
//     iconAnchor: [14, 14],
//     popupAnchor: [0, -14],
//   })
// }

export default function CommunityMapPage() {
  const [user, setUser] = useState(null)
  const [reports, setReports] = useState([])
  const [events, setEvents] = useState([])
  const [isClient, setIsClient] = useState(false)
  const [isLayersPanelOpen, setIsLayersPanelOpen] = useState(false)
  const router = useRouter()

  const [icons, setIcons] = useState<{
    pending: any
    in_progress: any
    resolved: any
    event: any
  } | null>(null)
  const leafletLoaded = useRef(false)

  useEffect(() => {
    if (leafletLoaded.current) return
    if (typeof window === "undefined") return
    ;(async () => {
      const L = (await import("leaflet")).default

      const createReportIcon = (status: "pending" | "in_progress" | "resolved") =>
        L.divIcon({
          className: "custom-marker",
          html: `<div style="
            width:20px;height:20px;border-radius:50%;
            background:${status === "pending" ? "#f59e0b" : status === "in_progress" ? "#3b82f6" : "#10b981"};
            border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.3)">
          </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          popupAnchor: [0, -12],
        })

      const createEventIcon = () =>
        L.divIcon({
          className: "custom-event-marker",
          html: `<div style="
            width:24px;height:24px;border-radius:50%;
            background:#8b5cf6;border:2px solid #fff;
            display:flex;align-items:center;justify-content:center;
            box-shadow:0 2px 4px rgba(0,0,0,.3)">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        })

      setIcons({
        pending: createReportIcon("pending"),
        in_progress: createReportIcon("in_progress"),
        resolved: createReportIcon("resolved"),
        event: createEventIcon(),
      })
      leafletLoaded.current = true
    })()
  }, [])

  // Layer states
  const [baseLayer, setBaseLayer] = useState("openstreetmap")
  const [showReports, setShowReports] = useState(true)
  const [showEvents, setShowEvents] = useState(true)
  const [showSafetyLevels, setShowSafetyLevels] = useState(false)

  // Map center (Barangay San Vicente)
  const mapCenter = [16.3953, 120.5969]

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
    loadData()
  }, [router])

  const loadData = () => {
    // Load reports
    const storedReports = JSON.parse(localStorage.getItem("reports") || "[]")
    const reportsWithCoords = storedReports.map((report) => ({
      ...report,
      coordinates: report.coordinates || {
        lat: 16.3953 + (Math.random() - 0.5) * 0.01,
        lng: 120.5969 + (Math.random() - 0.5) * 0.01,
      },
    }))
    setReports(reportsWithCoords)

    // Load events
    const storedEvents = JSON.parse(localStorage.getItem("events") || "[]")
    const eventsWithCoords = storedEvents.map((event) => ({
      ...event,
      coordinates: event.coordinates || {
        lat: 16.3953 + (Math.random() - 0.5) * 0.01,
        lng: 120.5969 + (Math.random() - 0.5) * 0.01,
      },
    }))
    setEvents(eventsWithCoords)
  }

  // Calculate distance between two coordinates in meters
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371000 // Earth's radius in meters
    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLng = ((lng2 - lng1) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  // Get overlapping areas for safety levels
  const getOverlappingAreas = () => {
    const unresolvedReports = reports.filter((report) => report.status !== "resolved")
    const overlappingAreas = []

    for (let i = 0; i < unresolvedReports.length; i++) {
      for (let j = i + 1; j < unresolvedReports.length; j++) {
        const report1 = unresolvedReports[i]
        const report2 = unresolvedReports[j]
        const distance = calculateDistance(
          report1.coordinates.lat,
          report1.coordinates.lng,
          report2.coordinates.lat,
          report2.coordinates.lng,
        )

        // If distance is less than 160m (80m + 80m), they overlap
        if (distance < 160) {
          // Calculate the intersection area center point
          const midLat = (report1.coordinates.lat + report2.coordinates.lat) / 2
          const midLng = (report1.coordinates.lng + report2.coordinates.lng) / 2

          // Calculate the radius of the overlapping area
          const overlapRadius = Math.max(10, 80 - distance / 2)

          overlappingAreas.push({
            id: `overlap-${report1.id}-${report2.id}`,
            coordinates: { lat: midLat, lng: midLng },
            radius: overlapRadius,
            reports: [report1, report2],
          })
        }
      }
    }

    return overlappingAreas
  }

  const getTileLayerUrl = () => {
    switch (baseLayer) {
      case "satellite":
        return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
      case "terrain":
        return "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
      default:
        return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    }
  }

  const getTileLayerAttribution = () => {
    switch (baseLayer) {
      case "satellite":
        return "&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community"
      case "terrain":
        return 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
      default:
        return '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }
  }

  const unresolvedReports = reports.filter((report) => report.status !== "resolved")
  const overlappingAreas = showSafetyLevels ? getOverlappingAreas() : []

  if (!user || !isClient) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-green-600 text-white p-4">
        <h1 className="text-lg font-semibold text-center">Community Map</h1>
      </div>

      <div className="relative h-[calc(100vh-140px)]">
        {/* Map */}
        <MapContainer center={mapCenter} zoom={15} className="h-full w-full">
          <TileLayer attribution={getTileLayerAttribution()} url={getTileLayerUrl()} />

          {/* Reports Layer */}
          {icons &&
            showReports &&
            reports.map((report) => (
              <Marker
                key={report.id}
                position={[report.coordinates.lat, report.coordinates.lng]}
                icon={icons?.[report.status]}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-semibold">{report.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{report.description}</p>
                    <Badge
                      className={
                        report.status === "pending"
                          ? "bg-yellow-500 text-white"
                          : report.status === "in_progress"
                            ? "bg-blue-500 text-white"
                            : "bg-green-500 text-white"
                      }
                    >
                      {report.status === "in_progress"
                        ? "In Progress"
                        : report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                    </Badge>
                    <p className="text-xs text-gray-500 mt-1">Reported: {new Date(report.date).toLocaleDateString()}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Events Layer */}
          {icons &&
            showEvents &&
            events.map((event) => (
              <Marker key={event.id} position={[event.coordinates.lat, event.coordinates.lng]} icon={icons?.event}>
                <Popup>
                  <div className="p-2">
                    <h3 className="font-semibold">{event.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">📅 {new Date(event.date).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500">📍 {event.location}</p>
                      <p className="text-xs text-green-600">🏆 {event.points} points</p>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

          {/* Safety Levels Layer - Yellow circles centered on each unresolved report */}
          {showSafetyLevels &&
            unresolvedReports.map((report) => (
              <Circle
                key={`safety-${report.id}`}
                center={[report.coordinates.lat, report.coordinates.lng]}
                radius={80}
                pathOptions={{
                  color: "#fbbf24",
                  fillColor: "#fbbf24",
                  fillOpacity: 0.2,
                  weight: 2,
                }}
              />
            ))}

          {/* Safety Levels Layer - Red circles for overlapping areas */}
          {showSafetyLevels &&
            overlappingAreas.map((overlap) => (
              <Circle
                key={overlap.id}
                center={[overlap.coordinates.lat, overlap.coordinates.lng]}
                radius={overlap.radius}
                pathOptions={{
                  color: "#ef4444",
                  fillColor: "#ef4444",
                  fillOpacity: 0.4,
                  weight: 2,
                }}
              />
            ))}
        </MapContainer>

        {/* Map Layers Panel - Top Right */}
        <div className="absolute top-4 right-4 z-[1000]">
          <Card className="w-64">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  <CardTitle className="text-sm">Map Layers</CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsLayersPanelOpen(!isLayersPanelOpen)}
                  className="h-6 w-6 p-0"
                >
                  {isLayersPanelOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </Button>
              </div>
            </CardHeader>
            {isLayersPanelOpen && (
              <CardContent className="pt-0 space-y-4">
                {/* Base Layers */}
                <div>
                  <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Base Layers</Label>
                  <div className="space-y-2 mt-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="openstreetmap"
                        name="baseLayer"
                        checked={baseLayer === "openstreetmap"}
                        onChange={() => setBaseLayer("openstreetmap")}
                        className="w-3 h-3"
                      />
                      <MapIcon className="h-3 w-3" />
                      <Label htmlFor="openstreetmap" className="text-xs">
                        OpenStreetMap
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="satellite"
                        name="baseLayer"
                        checked={baseLayer === "satellite"}
                        onChange={() => setBaseLayer("satellite")}
                        className="w-3 h-3"
                      />
                      <Satellite className="h-3 w-3" />
                      <Label htmlFor="satellite" className="text-xs">
                        Satellite
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="radio"
                        id="terrain"
                        name="baseLayer"
                        checked={baseLayer === "terrain"}
                        onChange={() => setBaseLayer("terrain")}
                        className="w-3 h-3"
                      />
                      <Mountain className="h-3 w-3" />
                      <Label htmlFor="terrain" className="text-xs">
                        Terrain
                      </Label>
                    </div>
                  </div>
                </div>

                {/* Overlay Layers */}
                <div>
                  <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Overlay Layers</Label>
                  <div className="space-y-2 mt-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-3 w-3 text-orange-500" />
                        <Label htmlFor="reports" className="text-xs">
                          Reports ({reports.length})
                        </Label>
                      </div>
                      <Switch id="reports" checked={showReports} onCheckedChange={setShowReports} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-3 w-3 text-purple-500" />
                        <Label htmlFor="events" className="text-xs">
                          Events ({events.length})
                        </Label>
                      </div>
                      <Switch id="events" checked={showEvents} onCheckedChange={setShowEvents} />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Shield className="h-3 w-3 text-yellow-500" />
                        <Label htmlFor="safety" className="text-xs">
                          Safety Levels ({unresolvedReports.length})
                        </Label>
                      </div>
                      <Switch id="safety" checked={showSafetyLevels} onCheckedChange={setShowSafetyLevels} />
                    </div>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 z-[1000]">
          <Card className="w-48">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Legend</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {showReports && (
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <span className="text-xs">Pending Reports</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-xs">In Progress</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-xs">Resolved</span>
                  </div>
                </div>
              )}
              {showEvents && (
                <div className="flex items-center space-x-2">
                  <Calendar className="h-3 w-3 text-purple-500" />
                  <span className="text-xs">Community Events</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Stats Panel */}
        <div className="absolute top-4 left-4 z-[1000]">
          <Card className="w-48">
            <CardContent className="p-3">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">Total Reports:</span>
                  <Badge variant="outline">{reports.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-600">Active Events:</span>
                  <Badge variant="outline">{events.filter((e) => e.status === "ongoing").length}</Badge>
                </div>
                {showSafetyLevels && (
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-600">Risk Areas:</span>
                    <Badge variant="outline">{overlappingAreas.length}</Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
