import React, { useEffect, useRef, useState } from 'react';
import { ADJ, PALETTE, POSITIONS, LABELS } from '../App';
import generateReport from './ReportGenerator';

export default function Hero() {
  const canvasRef = useRef(null);
  const [generating, setGenerating] = useState(false);

  const handleDownload = () => {
    setGenerating(true);
    setTimeout(() => {
      generateReport();
      setGenerating(false);
    }, 100);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animFrame;
    let t = 0;

    const W = canvas.width;
    const H = canvas.height;
    const nodes = POSITIONS.map((p, i) => ({
      x: p.x * 0.35 + W * 0.32,
      y: p.y * 0.3 + H * 0.15,
      color: PALETTE[i % 3],
      label: LABELS[i],
    }));

    function draw() {
      t += 0.01;
      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < 25; i++) {
        const px = ((i * 137.5 + t * 30) % W);
        const py = ((i * 97.3 + Math.sin(t + i) * 20 + t * 10) % H);
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56,189,248,${0.15 + Math.sin(t + i) * 0.1})`;
        ctx.fill();
      }

      ctx.lineWidth = 1.5;
      for (let v = 0; v < ADJ.length; v++) {
        for (const u of ADJ[v]) {
          if (u > v) {
            const a = nodes[v], b = nodes[u];
            ctx.strokeStyle = `rgba(100,116,139,${0.3 + Math.sin(t * 2 + v + u) * 0.15})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n, i) => {
        const floatY = Math.sin(t * 1.5 + i * 0.8) * 4;
        const x = n.x;
        const y = n.y + floatY;
        const r = 14;

        const grad = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 2.5);
        grad.addColorStop(0, n.color + '40');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 9px Segoe UI, system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.label, x, y);
      });

      animFrame = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animFrame);
  }, []);

  return (
    <div className="hero">
      <canvas
        ref={canvasRef}
        width={400}
        height={220}
        style={{
          position: 'absolute',
          top: '1rem',
          right: '2rem',
          opacity: 0.4,
          pointerEvents: 'none',
        }}
      />

      {/* Student info badge */}
      <div className="student-badge">
        <img
          src={process.env.PUBLIC_URL + '/amit_job_photo.jfif'}
          alt="Amit Mandhana"
          className="student-photo"
        />
        <span className="student-name">Amit Mandhana</span>
        <span className="student-meta">Reg. No: 868 | 4th Year</span>
      </div>

      <h1>Graph Coloring & Applications</h1>
      <p className="hero-subtitle">
        Graph Theory Assignment
      </p>
      <p>
        An interactive exploration of the Greedy Graph Coloring approximation
        algorithm and its application to university exam scheduling.
      </p>
      <div className="hero-stats">
        <div className="hero-stat">
          <span className="num">7</span>
          <span className="label">Vertices</span>
        </div>
        <div className="hero-stat">
          <span className="num">9</span>
          <span className="label">Edges</span>
        </div>
        <div className="hero-stat">
          <span className="num">3</span>
          <span className="label">Colors Used</span>
        </div>
        <div className="hero-stat">
          <span className="num">O(V+E)</span>
          <span className="label">Complexity</span>
        </div>
      </div>
      <div className="hero-cta">
        <a href="#exam" className="btn" style={{ textDecoration: 'none' }}>
          Exam Scheduling Demo
        </a>
        <a href="#builder" className="btn btn-outline" style={{ textDecoration: 'none' }}>
          Build Your Own Graph
        </a>
        <button
          className="btn btn-download"
          onClick={handleDownload}
          disabled={generating}
        >
          {generating ? 'Generating...' : 'Download Report PDF'}
        </button>
      </div>
    </div>
  );
}
