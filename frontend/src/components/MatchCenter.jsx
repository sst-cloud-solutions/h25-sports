import React from "react";
import Heatmap from "./Heatmap";
import PredictionWidget from "./PredictionWidget";
import PlayerCard from "./MatchCard";

export default function MatchCenter({ match, prediction }){
  const latest = match?.events?.[0];

  return (
    <div className="card-dark p-3">
      <div className="score mb-3">
        <div className="team">
          <div className="name">{match?.homeTeam || "Blue United"}</div>
          <div className="abbr muted">HOME</div>
        </div>

        <div className="score-badge">{match?.score?.home ?? 0} - {match?.score?.away ?? 0}</div>

        <div className="team text-end">
          <div className="name">{match?.awayTeam || "Red City"}</div>
          <div className="abbr muted">AWAY</div>
        </div>
      </div>

      <div className="row gx-3">
        <div className="col-md-8">
          <div className="heatmap-wrap mb-3">
            {latest?.positions ? <Heatmap positions={latest.positions} /> :
              <div className="p-4 muted">Player positioning will appear here</div>}
          </div>

          <div className="d-flex gap-2">
            <PlayerCard name="Player H" role="FW" stat="2 shots" />
            <PlayerCard name="Player A" role="MF" stat="1 key pass" />
          </div>
        </div>

        <div className="col-md-4">
          <PredictionWidget prediction={prediction} />
        </div>
      </div>
    </div>
  );
}
