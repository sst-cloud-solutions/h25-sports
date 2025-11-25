import React from "react";
import Heatmap from "./Heatmap";

export default function MatchCard({ match, prediction }) {
  if (!match) return null;

  return (
    <div className="card p-3 shadow-sm">
      <h4 className="mb-3">Live Match</h4>

      <div className="d-flex justify-content-between">
        <h5>Blue United vs Red City</h5>
        <h3>
          {match.score.home} - {match.score.away}
        </h3>
      </div>

      <div className="mt-4">
        <h6>Player Heatmap</h6>
        <Heatmap positions={match.positions} />
      </div>

      <div className="mt-4">
        <h6>Prediction</h6>
        {!prediction ? (
          <p className="text-muted">Waiting...</p>
        ) : (
          <div>
            <p>Home Win: {(prediction.homeProb * 100).toFixed(1)}%</p>
            <p>Draw: {(prediction.drawProb * 100).toFixed(1)}%</p>
            <p>Away Win: {(prediction.awayProb * 100).toFixed(1)}%</p>
            <p>
              Expected Score: {prediction.expectedScore.home} -{" "}
              {prediction.expectedScore.away}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
