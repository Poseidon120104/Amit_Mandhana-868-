import React, { useState, useCallback, useMemo } from 'react';
import GraphCanvas from './GraphCanvas';
import useScrollReveal from './ScrollReveal';
import { LABELS, ADJ, PALETTE, PALETTE_NAMES, greedyColoring } from '../App';

const PRESET_ORDERINGS = {
  'Natural (C1..C7)': [0, 1, 2, 3, 4, 5, 6],
  'Reverse (C7..C1)': [6, 5, 4, 3, 2, 1, 0],
  'Largest Degree First': [1, 2, 3, 4, 0, 5, 6], // deg: C2=3,C3=3,C4=3,C5=3,C1=2,C6=2,C7=2
  'Smallest Degree First': [0, 5, 6, 1, 2, 3, 4],
  'Random Shuffle': null, // computed on click
};

export default function OrderingLab() {
  const ref = useScrollReveal();
  const [customOrder, setCustomOrder] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [dragIdx, setDragIdx] = useState(-1);
  const [dragOverIdx, setDragOverIdx] = useState(-1);
  const [selectedPreset, setSelectedPreset] = useState('Natural (C1..C7)');

  const result = useMemo(() => greedyColoring(ADJ, customOrder), [customOrder]);

  const applyPreset = useCallback((name) => {
    setSelectedPreset(name);
    if (name === 'Random Shuffle') {
      const arr = [0, 1, 2, 3, 4, 5, 6];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      setCustomOrder(arr);
    } else {
      setCustomOrder(PRESET_ORDERINGS[name]);
    }
  }, []);

  // Drag handlers for reordering
  const handleDragStart = (idx) => setDragIdx(idx);
  const handleDragOver = (e, idx) => {
    e.preventDefault();
    setDragOverIdx(idx);
  };
  const handleDrop = (idx) => {
    if (dragIdx === -1 || dragIdx === idx) return;
    const newOrder = [...customOrder];
    const [moved] = newOrder.splice(dragIdx, 1);
    newOrder.splice(idx, 0, moved);
    setCustomOrder(newOrder);
    setSelectedPreset('Custom');
    setDragIdx(-1);
    setDragOverIdx(-1);
  };
  const handleDragEnd = () => {
    setDragIdx(-1);
    setDragOverIdx(-1);
  };

  return (
    <section id="ordering" ref={ref}>
      <h2>
        <span className="badge">03</span> Ordering Lab
      </h2>

      <div className="card">
        <p>
          See how <strong>vertex ordering affects the result</strong>! Drag the
          chips below to reorder vertices, or pick a preset. The greedy algorithm
          will re-run instantly with your ordering.
        </p>
      </div>

      {/* Preset buttons */}
      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {Object.keys(PRESET_ORDERINGS).map((name) => (
          <button
            key={name}
            className={`btn btn-sm ${selectedPreset === name ? '' : 'btn-outline'}`}
            onClick={() => applyPreset(name)}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Draggable ordering */}
      <h3>Vertex Order (drag to reorder)</h3>
      <div className="ordering-chips">
        {customOrder.map((v, idx) => (
          <div
            key={v}
            className={`ordering-chip ${dragIdx === idx ? 'dragging' : ''} ${
              dragOverIdx === idx ? 'drag-over' : ''
            }`}
            draggable
            onDragStart={() => handleDragStart(idx)}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDrop={() => handleDrop(idx)}
            onDragEnd={handleDragEnd}
            style={{
              borderColor:
                result.color[v] !== -1
                  ? PALETTE[result.color[v]]
                  : 'transparent',
            }}
          >
            {LABELS[v]}
          </div>
        ))}
      </div>

      {/* Results */}
      <div className="compare-grid" style={{ marginTop: '1.5rem' }}>
        <div>
          <h3>Colored Graph</h3>
          <GraphCanvas colors={result.color} animated={true} width={480} height={440} />
        </div>
        <div>
          <div className="card" style={{ margin: 0 }}>
            <h3 style={{ marginTop: 0 }}>Results</h3>
            <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
              Colors used:{' '}
              <strong
                style={{
                  color:
                    result.numColors <= 3
                      ? 'var(--success)'
                      : result.numColors === 4
                      ? 'var(--warning)'
                      : 'var(--pink)',
                  fontSize: '1.6rem',
                }}
              >
                {result.numColors}
              </strong>
              {result.numColors === 3 && (
                <span
                  style={{
                    marginLeft: '.5rem',
                    fontSize: '.85rem',
                    color: 'var(--success)',
                    background: 'rgba(52,211,153,.15)',
                    padding: '2px 10px',
                    borderRadius: 999,
                  }}
                >
                  Optimal!
                </span>
              )}
            </p>

            <h3>Color Assignment</h3>
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Vertex</th>
                  <th>Color</th>
                </tr>
              </thead>
              <tbody>
                {customOrder.map((v, idx) => (
                  <tr key={v}>
                    <td>#{idx + 1}</td>
                    <td>{LABELS[v]}</td>
                    <td>
                      <span
                        className="color-swatch"
                        style={{ background: PALETTE[result.color[v]] }}
                      />
                      {PALETTE_NAMES[result.color[v]]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="highlight-box" style={{ marginTop: '1rem' }}>
        <strong>Observation:</strong> For this particular graph, most orderings
        yield 3 colors (optimal). Try finding an ordering that uses 4! This
        demonstrates that while greedy can be suboptimal, well-structured graphs
        are often resilient to ordering choices.
      </div>
    </section>
  );
}
