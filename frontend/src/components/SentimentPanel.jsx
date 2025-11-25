import React from "react";

export default function SentimentPanel({ sentiment }) {
  if (!sentiment) {
    return (
      <div className="card p-3 shadow-sm">
        <h5>Social Sentiment</h5>
        <p className="text-muted">Waiting for updates...</p>
      </div>
    );
  }

  const s = sentiment.raw?.sentiment || {
    pos: 0.3,
    neu: 0.4,
    neg: 0.3,
  };

  return (
    <div className="card p-3 shadow-sm">
      <h5>Social Sentiment</h5>

      <div className="row text-center mt-3">
        <div className="col">
          <h4>{Math.round(s.pos * 100)}%</h4>
          <p className="text-success">Positive</p>
        </div>

        <div className="col">
          <h4>{Math.round(s.neu * 100)}%</h4>
          <p className="text-secondary">Neutral</p>
        </div>

        <div className="col">
          <h4>{Math.round(s.neg * 100)}%</h4>
          <p className="text-danger">Negative</p>
        </div>
      </div>

      {sentiment.raw?.top_hashtags && (
        <p className="mt-2 small">
          <strong>Top Hashtags:</strong> {sentiment.raw.top_hashtags.join(", ")}
        </p>
      )}
    </div>
  );
}
