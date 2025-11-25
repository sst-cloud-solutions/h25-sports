const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const connectDB = require("./config/db");
const { startPublishing } = require("./aggregator");
const Match = require("./models/Match");
const matchRoutes = require("./routes/Matches");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/matches", matchRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// SOCKET CONNECTION
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("subscribeMatch", ({ matchId }) => {
    socket.join(matchId);
    console.log(`Client subscribed to match ${matchId}`);
  });
});

// Normalize + Publish Event
async function publishEvent(event) {
  event.minute = event.minute ?? event.raw?.minute ?? 0;
  event.event_type = event.event_type ?? event.raw?.event_type ?? "unknown";
  event.sub_type = event.sub_type ?? event.raw?.sub_type ?? "";
  event.team = event.team ?? event.raw?.team ?? "";

  io.to(event.matchId).emit("match:update", event);
}

// START FEEDS
startPublishing("match_1001", "player-positioning-feed.json", publishEvent, 1500);
startPublishing("match_1001", "commentary-feed.json", publishEvent, 2000);
startPublishing("match_1001", "scoring-feed.json", publishEvent, 3000);
startPublishing("match_1001", "crowd-reactions-feed.json", publishEvent, 2500);
startPublishing("match_1001", "player-stats-feed.json", publishEvent, 3500);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`✔ Backend running on port ${PORT}`));
