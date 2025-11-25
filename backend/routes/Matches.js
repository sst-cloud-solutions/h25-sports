const express = require("express");
const Match = require("../models/Match");
const router = express.Router();

router.get("/", async (req, res) => {
  const matches = await Match.find();
  res.json(matches);
});

router.get("/:id", async (req, res) => {
  const match = await Match.findOne({ matchId: req.params.id });
  res.json(match);
});

module.exports = router;
