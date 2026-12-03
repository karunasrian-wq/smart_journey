
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function MapUpdater({ position }) {
  const map = useMap();

  map.setView(
    [position.latitude, position.longitude],
    16
  );

  return null;
}

const locationIcon = L.divIcon({
  className: "custom-location-marker",
  html: "📍",
  iconSize: [35, 35],
  iconAnchor: [17, 30]
});

function LiveMap({ position }) {
  return (
    <div className="live-map">
      <MapContainer
        center={[position.latitude, position.longitude]}
        zoom={16}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater position={position} />

        <Marker
          position={[position.latitude, position.longitude]}
          icon={locationIcon}
        >
          <Popup>Your current location</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export default LiveMap;
