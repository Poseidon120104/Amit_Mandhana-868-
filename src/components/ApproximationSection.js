import React, { useState } from 'react';
import useScrollReveal from './ScrollReveal';

export default function ApproximationSection() {
  const ref = useScrollReveal();
  const [activeTab, setActiveTab] = useState('why');

  return (
    <section id="approximation" ref={ref}>
      <h2>
        <span className="badge">06</span> Why Is It an Approximation Algorithm?
      </h2>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'why' ? 'active' : ''}`}
          onClick={() => setActiveTab('why')}
        >
          Why Approximate?
        </button>
        <button
          className={`tab ${activeTab === 'np' ? 'active' : ''}`}
          onClick={() => setActiveTab('np')}
        >
          NP-Hardness
        </button>
        <button
          className={`tab ${activeTab === 'compare' ? 'active' : ''}`}
          onClick={() => setActiveTab('compare')}
        >
          Comparison
        </button>
      </div>

      {activeTab === 'np' && (
        <div className="card">
          <h3>The Underlying NP-Hard Problem</h3>
          <p>
            Finding the <strong>chromatic number</strong> X(G) -- the minimum
            number of colors needed to properly color a graph -- is NP-hard. No
            known polynomial-time algorithm can solve it exactly for all graphs
            (unless P = NP).
          </p>
          <div className="highlight-box">
            <strong>Implication:</strong> For a graph with just 50 vertices,
            an exact algorithm might need to check trillions of possible
            colorings. The greedy approach gives us a valid answer instantly.
          </div>
        </div>
      )}

      {activeTab === 'why' && (
        <div className="card">
          <h3>Why Greedy Is an Approximation</h3>
          <ul>
            <li>
              <strong>No optimality guarantee:</strong> The greedy algorithm does
              not guarantee finding X(G). It may use more colors than necessary
              depending on vertex ordering.
            </li>
            <li>
              <strong>Order-sensitive:</strong> Different orderings of vertices can
              produce different numbers of colors. Some orderings yield optimal
              results; others do not.
            </li>
            <li>
              <strong>Polynomial runtime:</strong> It trades optimality for speed --
              it runs in O(V + E) time, making it practical for large graphs.
            </li>
            <li>
              <strong>Upper bound:</strong> It uses at most Delta(G) + 1 colors, where
              Delta(G) is the maximum degree of the graph.
            </li>
          </ul>
          <div className="highlight-box">
            <strong>Try it yourself:</strong> Visit the{' '}
            <a href="#ordering" style={{ color: 'var(--accent)' }}>
              Ordering Lab
            </a>{' '}
            below to see how different orderings affect the number of colors!
          </div>
        </div>
      )}

      {activeTab === 'compare' && (
        <div className="card">
          <h3>Comparison: Exact vs. Greedy</h3>
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Exact Algorithm</th>
                <th>Greedy (Approx.)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Optimality</td>
                <td>Always finds X(G)</td>
                <td>May use more colors</td>
              </tr>
              <tr>
                <td>Time Complexity</td>
                <td>Exponential / NP-hard</td>
                <td>O(V + E)</td>
              </tr>
              <tr>
                <td>Scalability</td>
                <td>Small graphs only</td>
                <td>Handles large graphs</td>
              </tr>
              <tr>
                <td>Deterministic?</td>
                <td>Yes</td>
                <td>Depends on ordering</td>
              </tr>
              <tr>
                <td>Practical Use</td>
                <td>Research / small problems</td>
                <td>Real-world scheduling</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
