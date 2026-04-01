import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { Link } from 'react-router-dom'

// Fix for default marker icons in Leaflet + React
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})
L.Marker.prototype.options.icon = DefaultIcon

export default function ListingMap({ vacancies = [], properties = [] }) {
  // Leaflet + React 18 Strict Mode: mount map only after client attach so the map
  // is not initialized twice on the same DOM node (which would blank the view).
  const [mapReady, setMapReady] = useState(false)
  useEffect(() => {
    setMapReady(true)
  }, [])

  // Default center (Hyderabad coordinates or middle of India)
  const defaultCenter = [17.3850, 78.4867]

  if (!mapReady) {
    return (
      <div className="map-wrapper map-wrapper--loading" aria-busy="true">
        <div className="map-loading-placeholder">Loading map…</div>
      </div>
    )
  }

  return (
    <div className="map-wrapper">
      <MapContainer center={defaultCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {/* Vacancies Markers */}
        {vacancies.map(v => v.latitude && v.longitude && (
          <Marker key={`v-${v.id}`} position={[v.latitude, v.longitude]}>
            <Popup>
              <div className="map-popup">
                <strong>Room in {v.location}</strong>
                <p>₹{v.rent}/mo</p>
                <Link to="/vacancies" className="btn btn-primary btn-xs">View Room</Link>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Properties Markers */}
        {properties.map(p => p.latitude && p.longitude && (
          <Marker key={`p-${p.id}`} position={[p.latitude, p.longitude]}>
            <Popup>
              <div className="map-popup">
                <strong>{p.bhkType} {p.propertyType}</strong>
                <p>₹{p.rent}/mo</p>
                <Link to="/properties" className="btn btn-primary btn-xs">View Rental</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
