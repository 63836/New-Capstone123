"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
})

// Custom icon for selected location
const selectedLocationIcon = L.divIcon({
  className: "custom-location-marker",
  html: `
    <div style="
      background: #2563eb;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
        <circle cx="12" cy="10" r="3"/>
      </svg>
    </div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
})

export default function MapComponent({ onLocationSelect, selectedLocation }) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    if (typeof window === "undefined") return

    // Initialize map
    if (!mapInstanceRef.current && mapRef.current) {
      mapInstanceRef.current = L.map(mapRef.current, {
        center: [16.3953, 120.5969], // Barangay San Vicente coordinates
        zoom: 16,
        scrollWheelZoom: true,
        zoomControl: true,
        attributionControl: true,
      })

      // Add tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)

      // Add click event listener
      mapInstanceRef.current.on("click", (e) => {
        const { lat, lng } = e.latlng

        // Remove existing marker
        if (markerRef.current) {
          mapInstanceRef.current.removeLayer(markerRef.current)
        }

        // Add new marker
        markerRef.current = L.marker([lat, lng], { icon: selectedLocationIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="text-align: center; padding: 4px;">
              <strong>Selected Location</strong><br>
              <small>${lat.toFixed(6)}, ${lng.toFixed(6)}</small>
            </div>
          `)

        // Call the callback
        onLocationSelect({ lat, lng })
      })

      // Invalidate size after a short delay to ensure proper rendering
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize()
        }
      }, 100)
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [onLocationSelect])

  // Update marker when selectedLocation changes externally
  useEffect(() => {
    if (mapInstanceRef.current && selectedLocation) {
      // Remove existing marker
      if (markerRef.current) {
        mapInstanceRef.current.removeLayer(markerRef.current)
      }

      // Add new marker
      markerRef.current = L.marker([selectedLocation.lat, selectedLocation.lng], { icon: selectedLocationIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div style="text-align: center; padding: 4px;">
            <strong>Selected Location</strong><br>
            <small>${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}</small>
          </div>
        `)
    } else if (mapInstanceRef.current && !selectedLocation && markerRef.current) {
      // Remove marker if no location selected
      mapInstanceRef.current.removeLayer(markerRef.current)
      markerRef.current = null
    }
  }, [selectedLocation])

  return <div ref={mapRef} className="w-full h-full cursor-crosshair" style={{ minHeight: "256px" }} />
}
