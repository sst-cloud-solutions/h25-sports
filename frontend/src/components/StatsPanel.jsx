import React from "react";

export default function StatsPanel({ match }){
  const possession = { home: 54, away: 46 }; // placeholder, replace with real data
  return (
    <div className="card-dark p-3 mb-3">
      <h6 className="fw-semibold">Match Analytics</h6>
      <div className="mt-2 small muted">Possession</div>
      <div className="d-flex gap-2 align-items-center mt-2">
        <div style={{flex:"1"}}><div className="fw-semibold">{possession.home}%</div><div className="muted small">Home</div></div>
        <div style={{flex:"1"}}><div className="fw-semibold text-end">{possession.away}%</div><div className="muted small text-end">Away</div></div>
      </div>

      <div className="mt-3 small muted">Shots</div>
      <div className="d-flex gap-2 mt-1 small">
        <div style={{flex:1}}><div className="fw-semibold">8</div><div className="muted small">Home</div></div>
        <div style={{flex:1}}><div className="fw-semibold text-end">5</div><div className="muted small text-end">Away</div></div>
      </div>
    </div>
  );
}
