import React, { useState, useRef, useCallback, useEffect } from 'react';
import useScrollReveal from './ScrollReveal';
import Confetti from './Confetti';
import { PALETTE, PALETTE_NAMES, greedyColoring } from '../App';

const CANVAS_W = 650;
const CANVAS_H = 480;
const NODE_R = 24;

export default function CustomGraphBuilder() {
  const sectionRef = useScrollReveal();
  const canvasRef = useRef(null);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [mode, setMode] = useState('add-node'); // add-node, add-edge, delete, move
  const [edgeStart, setEdgeStart] = useState(-1);
  const [hoveredNode, setHoveredNode] = useState(-1);
  const [dragging, setDragging] = useState(-1);
  const [colors, setColors] = useState([]);
  const [isColored, setIsColored] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  // Build adjacency list
  const buildAdj = useCallback(() => {
    const adj = nodes.map(() => []);
    edges.forEach(([a, b]) => {
      adj[a].push(b);
      adj[b].push(a);
    });
    return adj;
  }, [nodes, edges]);

  const runColoring = useCallback(() => {
    if (nodes.length === 0) {
      showToast('Add some nodes first!');
      return;
    }
    const adj = buildAdj();
    const result = greedyColoring(adj);
    setColors(result.color);
    setIsColored(true);
    setConfettiKey((k) => k + 1);
    showToast(`Colored with ${result.numColors} colors!`);
  }, [nodes, buildAdj, showToast]);

  const clearColors = useCallback(() => {
    setColors([]);
    setIsColored(false);
  }, []);

  const clearAll = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setColors([]);
    setIsColored(false);
    setEdgeStart(-1);
  }, []);

  const loadExample = useCallback(() => {
    // Petersen-like graph
    const r = 160;
    const cx = CANVAS_W / 2, cy = CANVAS_H / 2;
    const newNodes = [];
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      newNodes.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
    }
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      newNodes.push({ x: cx + r * 0.5 * Math.cos(angle), y: cy + r * 0.5 * Math.sin(angle) });
    }
    setNodes(newNodes);
    setEdges([
      [0,1],[1,2],[2,3],[3,4],[4,0],
      [5,7],[7,9],[9,6],[6,8],[8,5],
      [0,5],[1,6],[2,7],[3,8],[4,9],
    ]);
    setColors([]);
    setIsColored(false);
    showToast('Loaded Petersen graph!');
  }, [showToast]);

  // Find node at position
  const findNode = useCallback(
    (mx, my) => {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const dx = mx - nodes[i].x;
        const dy = my - nodes[i].y;
        if (dx * dx + dy * dy < NODE_R * NODE_R * 1.5) return i;
      }
      return -1;
    },
    [nodes]
  );

  const getMousePos = useCallback((e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  // Mouse handlers
  const handleMouseDown = useCallback(
    (e) => {
      const { x, y } = getMousePos(e);
      const nodeIdx = findNode(x, y);

      if (mode === 'add-node' && nodeIdx === -1) {
        setNodes((prev) => [...prev, { x, y }]);
        setColors([]);
        setIsColored(false);
      } else if (mode === 'add-edge') {
        if (nodeIdx === -1) return;
        if (edgeStart === -1) {
          setEdgeStart(nodeIdx);
        } else if (edgeStart !== nodeIdx) {
          const exists = edges.some(
            ([a, b]) =>
              (a === edgeStart && b === nodeIdx) ||
              (a === nodeIdx && b === edgeStart)
          );
          if (!exists) {
            setEdges((prev) => [...prev, [edgeStart, nodeIdx]]);
            setColors([]);
            setIsColored(false);
          }
          setEdgeStart(-1);
        }
      } else if (mode === 'delete' && nodeIdx !== -1) {
        setNodes((prev) => prev.filter((_, i) => i !== nodeIdx));
        setEdges((prev) =>
          prev
            .filter(([a, b]) => a !== nodeIdx && b !== nodeIdx)
            .map(([a, b]) => [
              a > nodeIdx ? a - 1 : a,
              b > nodeIdx ? b - 1 : b,
            ])
        );
        setColors([]);
        setIsColored(false);
      } else if (mode === 'move' && nodeIdx !== -1) {
        setDragging(nodeIdx);
      }
    },
    [mode, edgeStart, edges, findNode, getMousePos]
  );

  const handleMouseMove = useCallback(
    (e) => {
      const { x, y } = getMousePos(e);
      setHoveredNode(findNode(x, y));
      if (dragging !== -1) {
        setNodes((prev) =>
          prev.map((n, i) => (i === dragging ? { x, y } : n))
        );
      }
    },
    [dragging, findNode, getMousePos]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(-1);
  }, []);

  // Draw
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    canvas.style.width = `${CANVAS_W}px`;
    canvas.style.height = `${CANVAS_H}px`;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Grid dots
    ctx.fillStyle = 'rgba(100,116,139,0.1)';
    for (let x = 20; x < CANVAS_W; x += 40) {
      for (let y = 20; y < CANVAS_H; y += 40) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Edges
    edges.forEach(([a, b]) => {
      if (!nodes[a] || !nodes[b]) return;
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.strokeStyle =
        isColored && colors[a] !== undefined && colors[a] === colors[b]
          ? '#ef4444'
          : '#475569';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Edge-in-progress line
    if (mode === 'add-edge' && edgeStart !== -1 && nodes[edgeStart]) {
      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.moveTo(nodes[edgeStart].x, nodes[edgeStart].y);
      const lastPos = hoveredNode !== -1 && nodes[hoveredNode]
        ? nodes[hoveredNode]
        : nodes[edgeStart];
      ctx.lineTo(lastPos.x, lastPos.y);
      ctx.strokeStyle = 'rgba(56,189,248,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Nodes
    nodes.forEach((n, i) => {
      const r = i === hoveredNode ? NODE_R + 4 : NODE_R;

      // Glow for highlighted
      if (i === hoveredNode || i === edgeStart) {
        const grad = ctx.createRadialGradient(n.x, n.y, r, n.x, n.y, r * 2);
        grad.addColorStop(0, 'rgba(56,189,248,0.2)');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle =
        isColored && colors[i] !== undefined ? PALETTE[colors[i]] : '#334155';
      ctx.fill();
      ctx.strokeStyle =
        i === edgeStart
          ? '#38bdf8'
          : i === hoveredNode
          ? 'rgba(56,189,248,0.6)'
          : '#64748b';
      ctx.lineWidth = i === edgeStart ? 3 : 2;
      ctx.stroke();

      // Label
      ctx.fillStyle = isColored && colors[i] !== undefined ? '#0f172a' : '#e2e8f0';
      ctx.font = 'bold 13px Segoe UI, system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`V${i + 1}`, n.x, n.y);
    });

    // Instructions overlay when empty
    if (nodes.length === 0) {
      ctx.fillStyle = 'rgba(148,163,184,0.5)';
      ctx.font = '16px Segoe UI, system-ui';
      ctx.textAlign = 'center';
      ctx.fillText('Click anywhere to add vertices', CANVAS_W / 2, CANVAS_H / 2 - 10);
      ctx.font = '13px Segoe UI, system-ui';
      ctx.fillText('Then switch to "Add Edge" mode to connect them', CANVAS_W / 2, CANVAS_H / 2 + 15);
    }
  }, [nodes, edges, colors, isColored, hoveredNode, edgeStart, mode]);

  const numColors = isColored ? new Set(colors).size : 0;

  return (
    <section id="builder" ref={sectionRef}>
      <Confetti trigger={confettiKey} />

      <h2>
        <span className="badge">04</span> Custom Graph Builder
      </h2>

      <div className="card">
        <p>
          Build your own graph and run the greedy coloring algorithm on it!
          Add vertices, connect them with edges, then hit "Color Graph" to see
          the result.
        </p>
      </div>

      {/* Toolbar */}
      <div className="builder-toolbar">
        {[
          { id: 'add-node', label: 'Add Vertex' },
          { id: 'add-edge', label: 'Add Edge' },
          { id: 'move', label: 'Move' },
          { id: 'delete', label: 'Delete' },
        ].map((m) => (
          <button
            key={m.id}
            className={`mode-btn ${mode === m.id ? 'active' : ''}`}
            onClick={() => {
              setMode(m.id);
              setEdgeStart(-1);
            }}
          >
            {m.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button className="btn btn-sm" onClick={runColoring}>
          Color Graph
        </button>
        <button className="btn btn-sm btn-outline" onClick={clearColors}>
          Clear Colors
        </button>
        <button className="btn btn-sm btn-outline" onClick={clearAll}>
          Clear All
        </button>
        <button className="btn btn-sm btn-pink" onClick={loadExample}>
          Load Example
        </button>
      </div>

      <div className="canvas-wrap">
        <div className="builder-canvas-wrap">
          <canvas
            ref={canvasRef}
            style={{
              width: CANVAS_W,
              height: CANVAS_H,
              cursor:
                mode === 'add-node'
                  ? 'crosshair'
                  : mode === 'move'
                  ? dragging !== -1
                    ? 'grabbing'
                    : 'grab'
                  : mode === 'delete'
                  ? 'pointer'
                  : 'pointer',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
        </div>
        <div className="legend">
          <div className="card" style={{ margin: 0 }}>
            <h3 style={{ marginTop: 0 }}>Graph Info</h3>
            <p>
              Vertices: <strong>{nodes.length}</strong>
            </p>
            <p>
              Edges: <strong>{edges.length}</strong>
            </p>
            {nodes.length > 0 && (
              <p>
                Max Degree:{' '}
                <strong>
                  {Math.max(
                    ...nodes.map((_, i) =>
                      edges.filter(([a, b]) => a === i || b === i).length
                    )
                  )}
                </strong>
              </p>
            )}
            {isColored && (
              <>
                <p>
                  Colors Used:{' '}
                  <strong style={{ color: 'var(--success)' }}>{numColors}</strong>
                </p>
                <h3>Color Assignment</h3>
                {nodes.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      margin: '3px 0',
                      fontSize: '.85rem',
                    }}
                  >
                    <span
                      className="color-swatch"
                      style={{ background: PALETTE[colors[i]] }}
                    />
                    V{i + 1}: {PALETTE_NAMES[colors[i]] || `Color ${colors[i]}`}
                  </div>
                ))}
              </>
            )}

            <h3>Mode: {mode.replace('-', ' ')}</h3>
            <p style={{ fontSize: '.82rem' }}>
              {mode === 'add-node' && 'Click on the canvas to place a vertex.'}
              {mode === 'add-edge' &&
                (edgeStart === -1
                  ? 'Click a vertex to start an edge.'
                  : `Click another vertex to complete the edge from V${edgeStart + 1}.`)}
              {mode === 'move' && 'Click and drag a vertex to move it.'}
              {mode === 'delete' && 'Click a vertex to remove it and its edges.'}
            </p>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}
    </section>
  );
}
