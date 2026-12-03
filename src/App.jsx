import JourneyHistory from "./components/JourneyHistory";
import { useState, useRef, useEffect } from "react";



import {
  LayoutDashboard,
  MapPin,
  ShieldAlert,
  Users,
  Clock,
  Bell,
  Navigation,
  Activity,
  Car
} from "lucide-react";

import LiveMap from "./components/LiveMap";
import EmergencyContacts from "./components/EmergencyContacts";
import "./App.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [position, setPosition] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [saveMessage, setSaveMessage] = useState("Not started");
  const [contactsCount, setContactsCount] = useState(0);

  const watchId = useRef(null);
  const journeyId = useRef(null);

  // Start Journey
  const startJourney = async () => {
    if (!navigator.geolocation) {
      setGpsError("Your browser does not support GPS.");
      return;
    }

    if (isTracking) return;

    setGpsError("");
    setSaveMessage("Creating journey...");

    try {
      // Create journey in PostgreSQL
      const response = await fetch(`${API_URL}/journeys/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          start_location: "Current Location",
          destination: "Not specified"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Journey creation failed");
      }

      journeyId.current = data.journey.id;

      setSaveMessage("Journey created. Waiting for GPS...");

      // Get actual GPS location
      watchId.current = navigator.geolocation.watchPosition(
        async (location) => {
          const latitude = location.coords.latitude;
          const longitude = location.coords.longitude;
          const speed = location.coords.speed;

          setPosition({
            latitude,
            longitude
          });

          setIsTracking(true);

          try {
            // Save GPS location in PostgreSQL
            const gpsResponse = await fetch(
              `${API_URL}/journeys/location`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({
                  journey_id: journeyId.current,
                  latitude,
                  longitude,
                  speed: speed === null ? null : speed
                })
              }
            );

            const gpsData = await gpsResponse.json();

            if (!gpsResponse.ok) {
              throw new Error(gpsData.message || "GPS save failed");
            }

            setSaveMessage("GPS location saved successfully!");

          } catch (error) {
            console.error("GPS save error:", error);
            setGpsError("GPS received, but database save failed.");
          }
        },

        (error) => {
          setGpsError(error.message);
          setSaveMessage("GPS permission or location error");
        },

        {
          enableHighAccuracy: true,
          maximumAge: 5000,
          timeout: 15000
        }
      );

    } catch (error) {
      console.error("Journey error:", error);
      setGpsError(error.message);
      setSaveMessage("Journey creation failed");
    }
  };

  // Stop Journey
  const stopJourney = async () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    setIsTracking(false);

    if (journeyId.current !== null) {
      try {
        const response = await fetch(
          `${API_URL}/journeys/stop/${journeyId.current}`,
          {
            method: "PUT"
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not stop journey");
        }

        setSaveMessage("Journey stopped and saved successfully!");
        journeyId.current = null;

      } catch (error) {
        console.error("Stop journey error:", error);
        setGpsError(error.message);
        setSaveMessage("Journey stop failed");
      }
    }
  };

  // Cleanup GPS when component closes
  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <h2>🚗 Smart Journey</h2>
        <p className="menu-title">MAIN MENU</p>

        <a className="active"><LayoutDashboard /> Dashboard</a>
        <a><MapPin /> Live Tracking</a>
        <a><ShieldAlert /> Accident Detection</a>
        <a><Users /> Emergency Contacts</a>
        <a><Clock /> Journey History</a>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome to Smart Journey Safety System</p>
          </div>

          <div className="profile">
            <Bell />
            <span>Admin</span>
          </div>
        </header>

        <section className="welcome">
          <div>
            <h1>Travel Safe, Stay Protected!</h1>
            <p>AI-powered journey monitoring and emergency response.</p>
            
          </div>

          <Car size={65} />
        </section>

        <section className="stats">

          <div className="stat-card">
            <Navigation />
            <h3>Active Journeys</h3>
            <h1>{isTracking ? "01" : "00"}</h1>
            <p>Currently tracking</p>
          </div>

          <div className="stat-card">
            <ShieldAlert />
            <h3>Accident Alerts</h3>
            <h1>00</h1>
            <p>Detected alerts</p>
          </div>

          <div className="stat-card">
  <Users />
  <h3>Emergency Contacts</h3>
  <h1>{String(contactsCount).padStart(2, "0")}</h1>
  <p>Saved contacts</p>
</div>

          <div className="stat-card">
            <Activity />
            <h3>Safety Status</h3>

            <h1 className="safe">
              {isTracking ? "Tracking" : "Safe"}
            </h1>

            <p>GPS monitoring</p>
          </div>

        </section>

        <section className="content-grid">

          <div className="panel">

            <h2>Live Journey Tracking</h2>

            <div className="tracking-buttons">

              <button
                onClick={startJourney}
                disabled={isTracking || journeyId.current !== null}
              >
                Start Journey
              </button>

              <button
                onClick={stopJourney}
                disabled={journeyId.current === null}
                className="stop-button"
              >
                Stop Journey
              </button>

            </div>

            {gpsError && (
              <p className="gps-error">{gpsError}</p>
            )}

            <p className="coordinates">
              Status: {saveMessage}
            </p>

            {position ? (
              <>
                <LiveMap position={position} />

                <div className="coordinates">
                  <p>
                    Latitude: {position.latitude.toFixed(6)}
                  </p>

                  <p>
                    Longitude: {position.longitude.toFixed(6)}
                  </p>
                </div>
              </>
            ) : (
              <div className="map-placeholder">
                <MapPin size={45} />
                <h3>Live Map</h3>
                <p>Click Start Journey to access GPS</p>
              </div>
            )}

          </div>

          <div className="panel">
            <h2>Emergency Response</h2>

            <div className="response">
              <ShieldAlert size={35} />
              <h3>No Active Emergency</h3>
              <p>Your emergency alerts will appear here.</p>
            </div>
          </div>

        </section>
              

        {/* Emergency Contacts */}
      <EmergencyContacts onCountChange={setContactsCount} />
      <JourneyHistory />

      </main>

    </div>
  );
}

export default App;
