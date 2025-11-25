import React from "react";

export default function Timeline({ events }) {
  return (
    <div className="card p-3 shadow-sm">
      <h5 className="mb-3">Live Timeline</h5>

      <div style={{ maxHeight: "400px", overflowY: "auto" }}>
        {events.length === 0 && (
          <p className="text-muted">No live events yet…</p>
        )}

        {events.map((e, i) => (
          <div key={i} className="border-bottom py-2">
            <div className="d-flex justify-content-between">
              <strong>{e.event_type}</strong>
              <small className="text-muted">{e.minute}'</small>
            </div>

            {e.sub_type && (
              <div className="small text-primary">{e.sub_type}</div>
            )}

            {e.team && (
              <div className="small text-muted">Team: {e.team}</div>
            )}

            {e.raw?.commentary && (
              <div className="small text-secondary">
                {e.raw.commentary}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
