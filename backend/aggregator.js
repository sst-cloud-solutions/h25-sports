const fs = require("fs");
const path = require("path");

function loadFeed(filename) {
  const full = path.join(__dirname, "data/soccer-data", filename);
  console.log("Loading feed:", full);
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function startPublishing(matchId, file, callback, interval = 2000) {
  const feed = loadFeed(file);
  let i = 0;

  console.log(`▶ Starting publisher for: ${file}`);

  setInterval(() => {
    if (i >= feed.length) {
      console.log(`✔ Completed: ${file}`);
      return;
    }

    const e = feed[i++];

    const event = {
      matchId,
      eventId: e.eventId,
      event_type: e.event_type,
      sub_type: e.sub_type,
      minute: e.minute,
      timestamp: e.timestamp,
      team: e.team,
      positions: e.positions,
      raw: e
    };

    console.log("Publishing event:", event.event_type, event.sub_type);

    callback(event);
  }, interval);
}

module.exports = { startPublishing };
