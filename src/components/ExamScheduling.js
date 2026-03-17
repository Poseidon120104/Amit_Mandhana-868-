import React, { useState, useCallback } from 'react';
import GraphCanvas from './GraphCanvas';
import Confetti from './Confetti';
import useScrollReveal from './ScrollReveal';
import { LABELS, ADJ, PALETTE, PALETTE_NAMES, SLOT_NAMES, RESULT } from '../App';

export default function ExamScheduling() {
  const ref = useScrollReveal();
  const [currentStep, setCurrentStep] = useState(-1);
  const [showConfetti, setShowConfetti] = useState(0);

  const stepForward = useCallback(() => {
    setCurrentStep((s) => {
      const next = Math.min(s + 1, RESULT.steps.length);
      if (next === RESULT.steps.length) {
        setShowConfetti((c) => c + 1);
      }
      return next;
    });
  }, []);

  const stepBack = useCallback(() => {
    setCurrentStep((s) => Math.max(s - 1, -1));
  }, []);

  const reset = useCallback(() => {
    setCurrentStep(-1);
  }, []);

  const jumpToEnd = useCallback(() => {
    setCurrentStep(RESULT.steps.length);
    setShowConfetti((c) => c + 1);
  }, []);

  // Build colors array for current step
  const displayColors = new Array(7).fill(-1);
  for (let i = 0; i <= currentStep && i < RESULT.steps.length; i++) {
    const s = RESULT.steps[i];
    displayColors[s.vertex] = s.color;
  }

  // Highlighted edges for current step
  const highlightEdges = [];
  if (currentStep >= 0 && currentStep < RESULT.steps.length) {
    const s = RESULT.steps[currentStep];
    for (const u of s.neighbors) {
      highlightEdges.push([s.vertex, u]);
    }
  }

  const progress =
    currentStep < 0 ? 0 : Math.min(((currentStep + 1) / RESULT.steps.length) * 100, 100);

  // Step detail
  let stepContent;
  if (currentStep >= 0 && currentStep < RESULT.steps.length) {
    const s = RESULT.steps[currentStep];
    const coloredNeighbors = ADJ[s.vertex].filter((u) => displayColors[u] !== -1 || RESULT.steps.findIndex(st => st.vertex === u) < currentStep);
    console.log(coloredNeighbors);
    stepContent = (
      <>
        <p>
          <strong>Step {currentStep + 1} of {RESULT.steps.length}:</strong> Coloring{' '}
          <strong style={{ color: PALETTE[s.color] }}>{LABELS[s.vertex]}</strong>
        </p>
        <p>
          Neighbors:{' '}
          {ADJ[s.vertex].map((u, i) => (
            <span key={u}>
              {i > 0 && ', '}
              <span
                style={{
                  color: displayColors[u] !== -1 ? PALETTE[displayColors[u]] : 'var(--muted)',
                  fontWeight: displayColors[u] !== -1 ? 700 : 400,
                }}
              >
                {LABELS[u]}
                {displayColors[u] !== -1 && ` (${PALETTE_NAMES[displayColors[u]]})`}
              </span>
            </span>
          ))}
        </p>
        <p>
          Used colors:{' '}
          {s.usedColors.length > 0
            ? s.usedColors.map((c, i) => (
                <span key={c}>
                  {i > 0 && ', '}
                  <span
                    style={{
                      color: PALETTE[c],
                      fontWeight: 700,
                      padding: '2px 8px',
                      background: PALETTE[c] + '20',
                      borderRadius: 4,
                    }}
                  >
                    {PALETTE_NAMES[c]}
                  </span>
                </span>
              ))
            : 'none'}
        </p>
        <p style={{ marginTop: '.5rem', fontSize: '1rem' }}>
          Assigned:{' '}
          <span
            style={{
              color: PALETTE[s.color],
              fontWeight: 700,
              fontSize: '1.1rem',
              padding: '4px 12px',
              background: PALETTE[s.color] + '20',
              borderRadius: 8,
            }}
          >
            {PALETTE_NAMES[s.color]}
          </span>
        </p>
      </>
    );
  } else if (currentStep >= RESULT.steps.length) {
    stepContent = (
      <p style={{ color: 'var(--success)', fontWeight: 600, fontSize: '1.1rem' }}>
        All vertices colored! Used {new Set(RESULT.color).size} colors -- Optimal result!
      </p>
    );
  } else {
    stepContent = (
      <p>
        Use the controls below to walk through the algorithm step by step.
        Watch as each vertex gets colored!
      </p>
    );
  }

  // Schedule
  const slots = {};
  RESULT.color.forEach((c, v) => {
    if (!slots[c]) slots[c] = [];
    slots[c].push(LABELS[v]);
  });

  return (
    <section id="exam" ref={ref}>
      <Confetti trigger={showConfetti} />

      <h2>
        <span className="badge">01</span> University Exam Scheduling
      </h2>

      <div className="card">
        <h3>Problem Setup</h3>
        <p>
          Courses: <strong>{'{'} C1, C2, C3, C4, C5, C6, C7 {'}'}</strong>
        </p>
        <p>Conflict pairs (shared students):</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem', marginTop: '.5rem' }}>
          {[
            [0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,6],[5,6]
          ].map(([a, b]) => (
            <span
              key={`${a}-${b}`}
              style={{
                padding: '.25rem .6rem',
                background: 'var(--surface2)',
                borderRadius: 6,
                fontSize: '.85rem',
                fontFamily: 'monospace',
                color: 'var(--accent)',
              }}
            >
              ({LABELS[a]},{LABELS[b]})
            </span>
          ))}
        </div>
      </div>

      <h3>Conflict Graph -- Step-by-Step Coloring</h3>

      {/* Progress */}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="canvas-wrap">
        <GraphCanvas
          colors={displayColors}
          highlightVertex={
            currentStep >= 0 && currentStep < RESULT.steps.length
              ? RESULT.steps[currentStep].vertex
              : -1
          }
          highlightEdges={highlightEdges}
          animated={true}
        />
        <div className="legend">
          <div className="card" style={{ margin: 0 }}>
            <h3 style={{ marginTop: 0 }}>Adjacency List</h3>
            <pre style={{ margin: 0, fontSize: '.82rem' }}>
              <code>
                {LABELS.map((l, i) => (
                  `${l} -> ${ADJ[i].map(u => LABELS[u]).join(', ')}`
                )).join('\n')}
              </code>
            </pre>
          </div>
        </div>
      </div>

      <h3>Step-by-Step Greedy Coloring</h3>
      <div className="steps">
        {LABELS.map((label, i) => (
          <span
            key={label}
            className={`step ${
              i < currentStep ? 'done' : i === currentStep ? 'current' : ''
            }`}
            onClick={() => setCurrentStep(i)}
            title={`Jump to step ${i + 1}`}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="card">{stepContent}</div>

      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        <button className="btn btn-outline" onClick={reset} disabled={currentStep < 0}>
          Reset
        </button>
        <button className="btn btn-outline" onClick={stepBack} disabled={currentStep < 0}>
          Previous
        </button>
        <button
          className="btn"
          onClick={stepForward}
          disabled={currentStep >= RESULT.steps.length}
        >
          Next Step
        </button>
        <button className="btn btn-success" onClick={jumpToEnd}>
          Complete All
        </button>
      </div>

      <h3>Final Exam Schedule</h3>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Time Slot</th>
              <th>Color</th>
              <th>Courses</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(slots)
              .sort()
              .map((c, i) => (
                <tr key={c}>
                  <td>{SLOT_NAMES[i] || `Slot ${i + 1}`}</td>
                  <td>
                    <span
                      className="color-swatch"
                      style={{ background: PALETTE[c] }}
                    />
                    {PALETTE_NAMES[c]}
                  </td>
                  <td>
                    {slots[c].map((course, j) => (
                      <span
                        key={course}
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          background: PALETTE[c] + '20',
                          color: PALETTE[c],
                          borderRadius: 4,
                          marginRight: 4,
                          marginBottom: 4,
                          fontWeight: 600,
                          fontSize: '.85rem',
                        }}
                      >
                        {course}
                      </span>
                    ))}
                  </td>
                  <td>{slots[c].length}</td>
                </tr>
              ))}
          </tbody>
        </table>
        <div className="highlight-box" style={{ marginTop: '1rem' }}>
          <strong>Result:</strong> Only <strong>3 time slots</strong> are needed.
          This matches the chromatic number X(G) = 3, so the greedy algorithm
          found an optimal schedule for this graph.
        </div>
      </div>
    </section>
  );
}
