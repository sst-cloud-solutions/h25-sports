import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import MatchCard from "./components/MatchCard";
import SentimentPanel from "./components/SentimentPanel";
import Timeline from "./components/Timeline";

const SOCKET_URL = "http://localhost:3001";

const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  reconnection: true,
  reconnectionAttempts: 10,
});

export default function App() {
  const [match, setMatch] = useState({
    events: [],
    score: { home: 0, away: 0 },
    positions: {},
  });

  const [sentiment, setSentiment] = useState(null);
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
    // 🔵 Connection Log
    socket.on("connect", () => {
      console.log("🟢 Socket connected:", socket.id);

      // 🔔 MUST subscribe only after connect!
      socket.emit("subscribeMatch", { matchId: "match_1001" });
      console.log("📡 Subscribed to match_1001");
    });

    // 🔥 Event listener
    socket.on("match:update", (event) => {
      console.log("🔥 EVENT RECEIVED FRONTEND:", event);

      setMatch((prev) => {
        const updated = { ...prev };

        updated.events = [event, ...updated.events].slice(0, 50);

        if (event.event_type === "scoring" && event.sub_type === "goal") {
          if (event.team === "home") updated.score.home++;
          if (event.team === "away") updated.score.away++;
        }

        if (event.positions) updated.positions = event.positions;

        return updated;
      });

      if (event.event_type === "crowd_reaction") {
        setSentiment(event);
      }

      if (event.event_type === "commentary") {
        setPrediction({
          homeProb: Math.random(),
          drawProb: Math.random(),
          awayProb: Math.random(),
          expectedScore: { home: 2, away: 1 },
        });
      }
    });

    return () => {
      socket.off("match:update");
      socket.off("connect");
    };
  }, []);

  return (
    <div className="container py-4">
      <h1 className="mb-4 text-center">⚽ Live Sports Analytics Dashboard</h1>

      <MatchCard match={match} prediction={prediction} />

      <div className="row mt-4">
        <div className="col-md-4">
          <SentimentPanel sentiment={sentiment} />
        </div>

        <div className="col-md-8">
          <Timeline events={match.events} />
        </div>
      </div>
    </div>
  );
}
