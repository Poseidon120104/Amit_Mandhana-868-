import React, { useRef, useEffect, useState, useCallback } from 'react';
import { LABELS, ADJ, PALETTE, POSITIONS } from '../App';

export default function GraphCanvas({
  colors,
  highlightVertex = -1,
  highlightEdges = [],
  width = 520,
  height = 470,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  onVertexClick = null,
  animated = false,
}) {
  const canvasRef = useRef(null);
  const [hoveredVertex, setHoveredVertex] = useState(-1);
  const animRef = useRef(0);

  const getPos = useCallback(() => {
    return POSITIONS.map((p) => ({
      x: p.x * scale + offsetX,
      y: p.y * scale + offsetY,
    }));
  }, [scale, offsetX, offsetY]);

  // Handle mouse interactions
  const handleMouseMove = useCallback(
    (e) => {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (canvas.width / rect.width / (window.devicePixelRatio || 1));
      const my = (e.clientY - rect.top) * (canvas.height / rect.height / (window.devicePixelRatio || 1));
      const pos = getPos();
      let found = -1;
      for (let v = 0; v < pos.length; v++) {
        const dx = mx - pos[v].x;
        const dy = my - pos[v].y;
        if (dx * dx + dy * dy < 32 * 32) {
          found = v;
          break;
        }
      }
      setHoveredVertex(found);
    },
    [getPos]
  );

  const handleClick = useCallback(
    (e) => {
      if (!onVertexClick || hoveredVertex === -1) return;
      onVertexClick(hoveredVertex);
    },
    [hoveredVertex, onVertexClick]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const pos = getPos();

    function draw() {
      animRef.current += 0.02;
      const t = animRef.current;
      ctx.clearRect(0, 0, width, height);

      // Draw edges
      for (let v = 0; v < ADJ.length; v++) {
        for (const u of ADJ[v]) {
          if (u > v) {
            const isHighlighted = highlightEdges.some(
              ([a, b]) => (a === v && b === u) || (a === u && b === v)
            );
            const isHoveredEdge =
              hoveredVertex !== -1 && (v === hoveredVertex || u === hoveredVertex);

            if (isHighlighted) {
              ctx.strokeStyle = '#f472b6';
              ctx.lineWidth = 3;
              // Animated dash
              ctx.setLineDash([8, 4]);
              ctx.lineDashOffset = -t * 20;
            } else if (isHoveredEdge) {
              ctx.strokeStyle = 'rgba(56,189,248,0.6)';
              ctx.lineWidth = 2.5;
              ctx.setLineDash([]);
            } else {
              ctx.strokeStyle = '#475569';
              ctx.lineWidth = 2;
              ctx.setLineDash([]);
            }
            ctx.beginPath();
            ctx.moveTo(pos[v].x, pos[v].y);
            ctx.lineTo(pos[u].x, pos[u].y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }

      // Draw vertices
      for (let v = 0; v < ADJ.length; v++) {
        const p = pos[v];
        const isHovered = v === hoveredVertex;
        const isHighlight = v === highlightVertex;
        const floatY = animated ? Math.sin(t * 1.5 + v * 0.9) * 3 : 0;
        const r = isHovered ? 32 : 28;
        const cx = p.x;
        const cy = p.y + floatY;

        // Glow for highlighted or hovered
        if (isHighlight || isHovered) {
          const glowColor = isHighlight ? 'rgba(56,189,248,0.25)' : 'rgba(56,189,248,0.15)';
          const grad = ctx.createRadialGradient(cx, cy, r, cx, cy, r * 2.2);
          grad.addColorStop(0, glowColor);
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Main circle
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        if (colors[v] !== -1) {
          ctx.fillStyle = PALETTE[colors[v]];
        } else {
          ctx.fillStyle = isHovered ? '#475569' : '#334155';
        }
        ctx.fill();

        if (isHighlight) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#fff';
        } else if (isHovered) {
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = '#38bdf8';
        } else {
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#64748b';
        }
        ctx.stroke();

        // Degree badge
        if (isHovered) {
          ctx.fillStyle = 'rgba(56,189,248,0.9)';
          ctx.font = 'bold 10px Segoe UI, system-ui';
          ctx.textAlign = 'center';
          ctx.fillText(`deg: ${ADJ[v].length}`, cx, cy - r - 10);
        }

        // Label
        ctx.fillStyle = colors[v] !== -1 ? '#0f172a' : '#e2e8f0';
        ctx.font = `bold ${isHovered ? 16 : 15}px Segoe UI, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(LABELS[v], cx, cy);
      }

      if (animated || highlightEdges.length > 0) {
        requestAnimationFrame(draw);
      }
    }

    draw();
  }, [colors, highlightVertex, highlightEdges, hoveredVertex, width, height, scale, offsetX, offsetY, getPos, animated]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height, cursor: onVertexClick ? 'pointer' : 'default' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredVertex(-1)}
      onClick={handleClick}
    />
  );
}
