const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  eventId: String,
  event_type: String,
  sub_type: String,
  minute: Number,
  timestamp: Date,
  team: String,
  positions: mongoose.Schema.Types.Mixed,
  raw: mongoose.Schema.Types.Mixed
}, { _id: false });

const matchSchema = new mongoose.Schema({
  matchId: { type: String, unique: true },
  events: [eventSchema],
  score: {
    home: { type: Number, default: 0 },
    away: { type: Number, default: 0 }
  },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Match", matchSchema);
