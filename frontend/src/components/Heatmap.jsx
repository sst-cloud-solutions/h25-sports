import React, { useRef, useEffect } from "react";

export default function Heatmap({ positions }) {
  const canvasRef = useRef();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    // Background
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, width, height);

    if (!positions || Object.keys(positions).length === 0) {
      ctx.fillStyle = "white";
      ctx.font = "16px Arial";
      ctx.fillText("Waiting for player positions...", 20, 40);
      return;
    }

    Object.entries(positions).forEach(([player, p]) => {
      const x = (p.x / 100) * width;
      const y = (p.y / 100) * height;

      ctx.beginPath();
      ctx.fillStyle = "rgba(0,150,255,0.9)";
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "10px Arial";
      ctx.fillText(player, x + 8, y);
    });
  }, [positions]);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={250}
      className="border rounded w-100"
    />
  );
}
