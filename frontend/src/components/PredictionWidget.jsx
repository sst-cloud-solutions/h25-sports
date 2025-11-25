import React from "react";

export default function PredictionWidget({ prediction }) {
  if (!prediction) return (
    <div className="card-soft p-3">
      <h6 className="fw-semibold">Prediction</h6>
      <div className="muted small">Waiting for model...</div>
    </div>
  );

  return (
    <div className="card-soft p-3">
      <h6 className="fw-semibold">Prediction</h6>

      <div style={{marginTop:8}}>
        <div className="pred-bullet"><div className="pred-pill">Home</div><div className="muted">{(prediction.homeProb*100).toFixed(0)}%</div></div>
        <div className="pred-bullet"><div className="pred-pill">Draw</div><div className="muted">{(prediction.drawProb*100).toFixed(0)}%</div></div>
        <div className="pred-bullet"><div className="pred-pill">Away</div><div className="muted">{(prediction.awayProb*100).toFixed(0)}%</div></div>
      </div>

      <div className="mt-3 small muted">Expected score: {prediction.expectedScore?.home} - {prediction.expectedScore?.away}</div>
      <div className="mt-2 small">{prediction.explanation}</div>
    </div>
  );
}
