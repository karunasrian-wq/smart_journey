
import { useEffect, useState } from "react";

function JourneyHistory() {
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchJourneys = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/journeys/history"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch journey history");
      }

      const data = await response.json();
      setJourneys(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJourneys();
  }, []);

  return (
    <div className="journey-history">
      <h2>Journey History</h2>
      <p>View your previous and active journeys.</p>

      {loading && <p>Loading journey history...</p>}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Start Location</th>
                <th>Destination</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {journeys.length > 0 ? (
                journeys.map((journey) => (
                  <tr key={journey.id}>
                    <td>{journey.id}</td>
                    <td>{journey.start_location || "N/A"}</td>
                    <td>{journey.destination || "N/A"}</td>
                    <td>
                      {new Date(journey.start_time).toLocaleString()}
                    </td>
                    <td>
                      {journey.end_time
                        ? new Date(journey.end_time).toLocaleString()
                        : "Not completed"}
                    </td>
                    <td>
  <span className={`status-badge ${journey.status}`}>
    {journey.status}
  </span>
</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No journey records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default JourneyHistory;
