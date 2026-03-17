import React, { useState, useEffect } from 'react';
import useScrollReveal from './ScrollReveal';

function AnimatedCounter({ target, duration = 1500, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!started) return;
    const steps = 40;
    const increment = target / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [started, target, duration]);

  return (
    <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.4rem' }}>
      {prefix}{count}{suffix}
    </span>
  );
}

export default function ComplexitySection() {
  const ref = useScrollReveal();

  return (
    <section id="complexity" ref={ref}>
      <h2>
        <span className="badge">07</span> Solution Quality & Complexity
      </h2>

      <div className="compare-grid">
        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ marginTop: 0 }}>Time Complexity</h3>
          <span className="complexity" style={{ fontSize: '1.2rem', padding: '.4rem 1.2rem' }}>
            O(V + E)
          </span>
          <p style={{ marginTop: '.75rem' }}>
            Each vertex is processed once. Neighbor checks sum to O(E) total.
          </p>
          <div style={{ marginTop: '1rem' }}>
            <p style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
              For our graph: V=<AnimatedCounter target={7} duration={800} /> + E=<AnimatedCounter target={9} duration={800} /> = <AnimatedCounter target={16} duration={1000} /> operations
            </p>
          </div>
        </div>

        <div className="card" style={{ textAlign: 'center' }}>
          <h3 style={{ marginTop: 0 }}>Space Complexity</h3>
          <span className="complexity" style={{ fontSize: '1.2rem', padding: '.4rem 1.2rem' }}>
            O(V)
          </span>
          <p style={{ marginTop: '.75rem' }}>
            Color array + temporary set bounded by vertex degree.
          </p>
          <div style={{ marginTop: '1rem' }}>
            <p style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
              For our graph: <AnimatedCounter target={7} duration={800} /> slots in color array
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Quality of the Solution</h3>
        <ul>
          <li>
            <strong>Upper Bound:</strong> The greedy algorithm uses at most{' '}
            <strong>Delta(G) + 1</strong> colors, where Delta(G) is the maximum degree.
          </li>
          <li>
            <strong>Best case:</strong> With an optimal vertex ordering (e.g., a
            perfect elimination ordering for chordal graphs), the greedy
            algorithm can achieve the chromatic number exactly.
          </li>
          <li>
            <strong>Worst case:</strong> For adversarial orderings, the algorithm
            can use up to O(n / log n) times the optimal.
          </li>
          <li>
            <strong>In practice:</strong> Heuristic orderings such as{' '}
            <em>Largest Degree First</em> or <em>Smallest Last</em> tend to
            produce near-optimal results on real-world graphs.
          </li>
        </ul>

        {/* Visual quality meter */}
        <div style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', color: 'var(--muted)', marginBottom: '.25rem' }}>
            <span>Optimal (X(G) = 3)</span>
            <span>Upper bound (Delta+1 = 4)</span>
          </div>
          <div className="progress-bar" style={{ height: '12px' }}>
            <div className="progress-fill" style={{ width: '75%' }} />
          </div>
          <p style={{ textAlign: 'center', marginTop: '.5rem', fontSize: '.85rem' }}>
            Our result: <strong style={{ color: 'var(--success)' }}>3 colors</strong> -- Optimal!
          </p>
        </div>

        <div className="highlight-box">
          For the exam scheduling graph in this assignment, the greedy algorithm
          achieves the <strong>optimal chromatic number X(G) = 3</strong> using
          the natural vertex ordering.
        </div>
      </div>
    </section>
  );
}
