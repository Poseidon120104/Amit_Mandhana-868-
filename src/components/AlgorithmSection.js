import React, { useState } from 'react';
import useScrollReveal from './ScrollReveal';
import { LABELS, ADJ } from '../App';

export default function AlgorithmSection() {
  const ref = useScrollReveal();
  const [showMatrix, setShowMatrix] = useState(false);

  const n = LABELS.length;
  const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
  ADJ.forEach((neighbors, v) => {
    neighbors.forEach((u) => { matrix[v][u] = 1; });
  });

  return (
    <section id="algorithm" ref={ref}>
      <h2>
        <span className="badge">05</span> Greedy Graph Coloring Algorithm
      </h2>

      <div className="card">
        <h3>How It Works</h3>
        <ol>
          <li>
            Order the vertices of the graph (e.g., by degree, or simply V1, V2,
            ..., Vn).
          </li>
          <li>
            For each vertex in order, assign the <strong>smallest color</strong>{' '}
            that has not been used by any of its already-colored neighbors.
          </li>
          <li>Repeat until every vertex is colored.</li>
        </ol>
        <div className="highlight-box">
          <strong>Key insight:</strong> The algorithm never backtracks -- each
          vertex is colored exactly once, making it fast but potentially
          sub-optimal.
        </div>
      </div>

      <div className="card">
        <h3>Adjacency Matrix</h3>
        <p style={{ marginBottom: '.75rem' }}>
          Hover over cells to see connections. Click to toggle view.
        </p>
        <button
          className={`btn btn-sm ${showMatrix ? '' : 'btn-outline'}`}
          onClick={() => setShowMatrix(!showMatrix)}
        >
          {showMatrix ? 'Hide Matrix' : 'Show Adjacency Matrix'}
        </button>

        {showMatrix && (
          <div
            className="adj-matrix"
            style={{ gridTemplateColumns: `repeat(${n + 1}, 36px)`, marginTop: '1rem' }}
          >
            {/* Header row */}
            <div className="adj-cell header"></div>
            {LABELS.map((l) => (
              <div key={`h-${l}`} className="adj-cell header">{l}</div>
            ))}
            {/* Data rows */}
            {LABELS.map((rowLabel, r) => (
              <React.Fragment key={`row-${r}`}>
                <div className="adj-cell header">{rowLabel}</div>
                {LABELS.map((_, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`adj-cell ${r === c ? 'self' : matrix[r][c] ? 'edge' : 'no-edge'}`}
                    title={
                      r === c
                        ? `${LABELS[r]} (self)`
                        : matrix[r][c]
                        ? `${LABELS[r]} -- ${LABELS[c]} (conflict)`
                        : `No conflict`
                    }
                  >
                    {r === c ? '-' : matrix[r][c] ? '1' : '0'}
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <h3>Pseudocode</h3>
      <pre>
        <code>{`function greedyColoring(Graph G):
    for each vertex v in V(G):
        usedColors <- { color[u] : u in neighbors(v) and u is colored }
        color[v] <- smallest positive integer not in usedColors
    return color`}</code>
      </pre>

      <h3>JavaScript Implementation</h3>
      <pre>
        <code>{`function greedyColoring(adjList) {
    const color = new Array(adjList.length).fill(-1);

    for (let v = 0; v < adjList.length; v++) {
        // Collect colors used by colored neighbors
        const usedColors = new Set();
        for (const u of adjList[v]) {
            if (color[u] !== -1) usedColors.add(color[u]);
        }
        // Assign smallest available color
        let c = 0;
        while (usedColors.has(c)) c++;
        color[v] = c;
    }
    return color;
}`}</code>
      </pre>
    </section>
  );
}
