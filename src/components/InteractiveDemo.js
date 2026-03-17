import React, { useState, useRef, useCallback } from 'react';
import GraphCanvas from './GraphCanvas';
import Confetti from './Confetti';
import useScrollReveal from './ScrollReveal';
import { PALETTE, PALETTE_NAMES, SLOT_NAMES, RESULT } from '../App';

export default function InteractiveDemo() {
  const sectionRef = useScrollReveal();
  const [demoStep, setDemoStep] = useState(-1);
  const [demoColors, setDemoColors] = useState(new Array(7).fill(-1));
  const [speed, setSpeed] = useState(800);
  const [isPlaying, setIsPlaying] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);
  const intervalRef = useRef(null);
  const stepRef = useRef(-1);

  const advance = useCallback(() => {
    stepRef.current += 1;
    const s = stepRef.current;
    if (s < RESULT.steps.length) {
      setDemoStep(s);
      setDemoColors((prev) => {
        const next = [...prev];
        next[RESULT.steps[s].vertex] = RESULT.steps[s].color;
        return next;
      });
    } else {
      setDemoStep(s);
      setIsPlaying(false);
      setConfettiKey((k) => k + 1);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, []);

  const startAutoPlay = useCallback(() => {
    if (intervalRef.current) return;
    if (stepRef.current >= RESULT.steps.length) {
      stepRef.current = -1;
      setDemoStep(-1);
      setDemoColors(new Array(7).fill(-1));
    }
    setIsPlaying(true);
    intervalRef.current = setInterval(advance, speed);
  }, [advance, speed]);

  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const reset = useCallback(() => {
    pause();
    stepRef.current = -1;
    setDemoStep(-1);
    setDemoColors(new Array(7).fill(-1));
  }, [pause]);

  const stepOnce = useCallback(() => {
    pause();
    advance();
  }, [pause, advance]);

  // Update interval speed when changed
  const handleSpeedChange = useCallback(
    (newSpeed) => {
      setSpeed(newSpeed);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = setInterval(advance, newSpeed);
      }
    },
    [advance]
  );

  const colored = demoColors.filter((c) => c !== -1).length;
  const numColors = new Set(demoColors.filter((c) => c !== -1)).size;
  const progress = (colored / 7) * 100;

  // Highlight edges for current step
  const highlightEdges = [];
  if (demoStep >= 0 && demoStep < RESULT.steps.length) {
    const s = RESULT.steps[demoStep];
    for (const u of s.neighbors) {
      highlightEdges.push([s.vertex, u]);
    }
  }

  return (
    <section id="demo" ref={sectionRef}>
      <Confetti trigger={confettiKey} />

      <h2>
        <span className="badge">02</span> Interactive Demo
      </h2>
      <div className="card">
        <p>
          Watch the algorithm color the graph in real time. Control the speed,
          step through manually, or let it auto-play. Hover over vertices to see
          their degree and connections!
        </p>
      </div>

      {/* Progress */}
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <p style={{ fontSize: '.8rem', color: 'var(--muted)', textAlign: 'center', margin: '.25rem 0 .75rem' }}>
        {colored} / 7 vertices colored
      </p>

      <div className="canvas-wrap">
        <GraphCanvas
          colors={demoColors}
          highlightVertex={
            demoStep >= 0 && demoStep < 7
              ? RESULT.steps[Math.min(demoStep, RESULT.steps.length - 1)].vertex
              : -1
          }
          highlightEdges={highlightEdges}
          width={600}
          height={470}
          scale={1.1}
          offsetX={30}
          offsetY={5}
          animated={true}
        />
        <div className="legend">
          <div className="card" style={{ margin: 0 }}>
            <h3 style={{ marginTop: 0 }}>Color Legend</h3>
            {SLOT_NAMES.slice(0, 3).map((name, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  margin: '6px 0',
                  padding: '4px 8px',
                  borderRadius: 6,
                  background: numColors > i ? PALETTE[i] + '15' : 'transparent',
                  transition: 'background .3s',
                }}
              >
                <span
                  className="color-swatch"
                  style={{
                    background: PALETTE[i],
                    width: 18,
                    height: 18,
                    opacity: numColors > i ? 1 : 0.3,
                    transition: 'opacity .3s',
                  }}
                />
                <span style={{ opacity: numColors > i ? 1 : 0.4 }}>
                  {PALETTE_NAMES[i]} -- {name}
                </span>
              </div>
            ))}

            <h3>Live Stats</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem' }}>
              <div className="card" style={{ padding: '.75rem', margin: 0, textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--accent)' }}>
                  {colored}
                </div>
                <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>Colored</div>
              </div>
              <div className="card" style={{ padding: '.75rem', margin: 0, textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--pink)' }}>
                  {numColors}
                </div>
                <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>Colors</div>
              </div>
              <div className="card" style={{ padding: '.75rem', margin: 0, textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--success)' }}>3</div>
                <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>Max Deg</div>
              </div>
              <div className="card" style={{ padding: '.75rem', margin: 0, textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--warning)' }}>4</div>
                <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>Bound</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Speed control */}
      <div className="speed-control">
        <label>Speed:</label>
        <input
          type="range"
          className="speed-slider"
          min="200"
          max="2000"
          step="100"
          value={2200 - speed}
          onChange={(e) => handleSpeedChange(2200 - Number(e.target.value))}
        />
        <span style={{ fontSize: '.8rem', color: 'var(--muted)', minWidth: 60 }}>
          {(speed / 1000).toFixed(1)}s
        </span>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        <button className="btn btn-outline" onClick={reset}>
          Reset
        </button>
        <button className="btn btn-outline" onClick={stepOnce} disabled={demoStep >= RESULT.steps.length}>
          Step
        </button>
        {isPlaying ? (
          <button className="btn btn-warning" onClick={pause}>
            Pause
          </button>
        ) : (
          <button className="btn" onClick={startAutoPlay}>
            {demoStep >= RESULT.steps.length ? 'Replay' : demoStep >= 0 ? 'Resume' : 'Auto-Play'}
          </button>
        )}
      </div>
    </section>
  );
}
