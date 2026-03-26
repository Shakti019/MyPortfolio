'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { IVisitor } from '@/models/Visitor';
import L from 'leaflet';

// Leaflet icon fix for Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface VisitorMapProps {
  visitors: any[]; // Avoid trying to import Mongoose types in client component
}

export default function VisitorMap({ visitors }: VisitorMapProps) {
  // Center map on the most recent visitor or default to 0,0
  const center: [number, number] = visitors.length > 0 
    ? [visitors[0].latitude, visitors[0].longitude] 
    : [20, 0];

  return (
    <div className="h-[400px] w-full rounded-md overflow-hidden border">
      <MapContainer 
        center={center} 
        zoom={2} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {visitors.map((visitor) => (
             visitor.latitude && visitor.longitude ? (
              <Marker 
                key={visitor._id} 
                position={[visitor.latitude, visitor.longitude]}
              >
                <Popup>
                  <div className="text-sm">
                    <p><strong>IP:</strong> {visitor.ip}</p>
                    <p><strong>Location:</strong> {visitor.city}, {visitor.country}</p>
                    <p><strong>Time:</strong> {new Date(visitor.timestamp).toLocaleString()}</p>
                    <p><strong>Device:</strong> {visitor.isMobile ? 'Mobile' : 'Desktop'}</p>
                  </div>
                </Popup>
              </Marker>
            ) : null
        ))}
      </MapContainer>
    </div>
  );
}
