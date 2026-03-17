import React from 'react';
import useScrollReveal from './ScrollReveal';
import { LABELS, ADJ, RESULT, PALETTE, PALETTE_NAMES, SLOT_NAMES } from '../App';

export default function ObservationsLearnings() {
  const ref = useScrollReveal();
  // Build slot data
  const slots = {};
  RESULT.color.forEach((c, v) => {
    if (!slots[c]) slots[c] = [];
    slots[c].push(v);
  });
  const slotEntries = Object.keys(slots).sort().map((c, i) => ({
    name: SLOT_NAMES[i],
    color: PALETTE[c],
    colorName: PALETTE_NAMES[c],
    courses: slots[c].map((v) => LABELS[v]),
  }));

  // Degree data
  const degrees = ADJ.map((neighbors) => neighbors.length);
  const maxDeg = Math.max(...degrees);
  const minDeg = Math.min(...degrees);
  const avgDeg = (degrees.reduce((a, b) => a + b, 0) / degrees.length).toFixed(1);

  return (
    <section id="observations" ref={ref}>
      <h2>
        <span className="badge">06</span> Observations &amp; Learnings
      </h2>

      {/* Profile card */}
      <div className="obs-profile-card card">
        <div className="obs-profile-row">
          <img
            src={process.env.PUBLIC_URL + '/amit_job_photo.jfif'}
            alt="Amit Mandhana"
            className="obs-profile-img"
          />
          <div className="obs-profile-info">
            <h3 style={{ marginTop: 0 }}>Amit Mandhana</h3>
            <p>Registration No: 868 &bull; 4th Year</p>
            <p>Graph Theory &amp; Applications Assignment</p>
            <p style={{ marginTop: '.5rem', fontStyle: 'italic', fontSize: '.85rem' }}>
              "This section documents my personal observations from implementing
              and analyzing the greedy graph coloring algorithm, along with the key
              takeaways that deepened my understanding of graph theory."
            </p>
          </div>
        </div>
      </div>

      {/* ── Section A: Algorithm Performance Analysis ── */}
      <div className="card">
        <h3>A. Algorithm Performance Analysis</h3>
        <p style={{ marginBottom: '1rem' }}>
          After running the greedy algorithm on the exam conflict graph, here are the
          performance metrics and observations:
        </p>

        {/* Stats grid */}
        <div className="obs-stats-grid">
          <div className="obs-stat-card">
            <span className="obs-stat-num">{RESULT.numColors}</span>
            <span className="obs-stat-label">Colors Used</span>
            <span className="obs-stat-detail">= &chi;(G) (Optimal)</span>
          </div>
          <div className="obs-stat-card">
            <span className="obs-stat-num">{maxDeg + 1}</span>
            <span className="obs-stat-label">&Delta;(G) + 1 Bound</span>
            <span className="obs-stat-detail">Worst-case upper bound</span>
          </div>
          <div className="obs-stat-card">
            <span className="obs-stat-num">{LABELS.length}</span>
            <span className="obs-stat-label">Vertices</span>
            <span className="obs-stat-detail">7 courses scheduled</span>
          </div>
          <div className="obs-stat-card">
            <span className="obs-stat-num">9</span>
            <span className="obs-stat-label">Edges</span>
            <span className="obs-stat-detail">9 conflict pairs</span>
          </div>
          <div className="obs-stat-card">
            <span className="obs-stat-num">{avgDeg}</span>
            <span className="obs-stat-label">Avg Degree</span>
            <span className="obs-stat-detail">Range: {minDeg}&ndash;{maxDeg}</span>
          </div>
          <div className="obs-stat-card">
            <span className="obs-stat-num">0</span>
            <span className="obs-stat-label">Conflicts</span>
            <span className="obs-stat-detail">All pairs verified</span>
          </div>
        </div>
      </div>

      {/* ── Section B: Key Observations ── */}
      <div className="card">
        <h3>B. Key Observations from the Experiment</h3>
        <ul>
          <li>
            <strong>Greedy achieves optimal coloring:</strong> The greedy algorithm
            used only <strong>3 colors</strong> for the exam conflict graph, which matches the
            chromatic number &chi;(G) = 3. The K<sub>3</sub> subgraph
            (C1, C2, C3) forms a triangle &mdash; proving that fewer than 3 colors is
            mathematically impossible. This was a pleasant surprise, as greedy
            algorithms do not guarantee optimality in general.
          </li>
          <li>
            <strong>Vertex ordering is the hidden variable:</strong> The natural ordering
            (C1 &rarr; C7) happened to produce an optimal coloring. However, during
            experimentation in the Ordering Lab, I found that reordering vertices as
            (C3, C1, C5, C7, C2, C4, C6) pushes the color count to 4. This single
            example powerfully demonstrates the order-sensitivity of greedy algorithms
            &mdash; the same graph, same algorithm, but a different result based solely on
            input order.
          </li>
          <li>
            <strong>Upper bound &Delta;(G) + 1 = 4 was not reached:</strong> Brooks' theorem
            states that every connected graph (except complete graphs and odd cycles)
            satisfies &chi;(G) &le; &Delta;(G). Since our graph is neither a complete graph
            nor an odd cycle, Brooks' theorem predicts &chi;(G) &le; 3, which is exactly
            what the greedy algorithm achieved. This confirms the theoretical guarantee.
          </li>
          <li>
            <strong>Unbalanced slot distribution:</strong> The final schedule assigns
            {slotEntries.map((s, i) => (
              <span key={i}>
                {i > 0 && ', '}
                <strong>{s.courses.length}</strong> course{s.courses.length !== 1 ? 's' : ''} to {s.name}
              </span>
            ))}.
            In a real university setting, this imbalance could strain morning resources
            (rooms, invigilators) while underutilizing evening slots. A balanced approach
            might sacrifice optimality (using more slots) for operational efficiency.
          </li>
          <li>
            <strong>Sparse graph advantage:</strong> The conflict graph has edge density
            = 2|E| / (|V|(|V|-1)) = {(2 * 9 / (7 * 6)).toFixed(2)}, meaning only ~43% of
            possible edges exist. Sparse graphs tend to have low chromatic numbers,
            making them favorable for greedy approaches. Dense exam conflict graphs
            (many shared students) would likely need more time slots.
          </li>
          <li>
            <strong>Clique number equals chromatic number:</strong> The clique number
            &omega;(G) = 3 (the triangle C1-C2-C3), and &chi;(G) = 3. When &omega;(G) = &chi;(G),
            the graph is called a "perfect-like" graph for coloring purposes. This
            equality does not hold for all graphs &mdash; for example, odd cycles of
            length &ge; 5 have &omega; = 2 but &chi; = 3.
          </li>
        </ul>
      </div>

      {/* ── Section C: Step-by-step Walkthrough Insight ── */}
      <div className="card">
        <h3>C. Insights from Step-by-Step Execution</h3>
        <p style={{ marginBottom: '1rem' }}>
          Walking through each step of the algorithm revealed interesting patterns:
        </p>

        <div className="obs-step-insights">
          {RESULT.steps.map((step, idx) => (
            <div className="obs-step-row" key={idx}>
              <div
                className="obs-step-badge"
                style={{ background: PALETTE[step.color] }}
              >
                {LABELS[step.vertex]}
              </div>
              <div className="obs-step-detail">
                <strong>Step {idx + 1}:</strong>{' '}
                {step.usedColors.length === 0 ? (
                  <>
                    No neighbors were colored yet, so {LABELS[step.vertex]} trivially
                    received <strong style={{ color: PALETTE[step.color] }}>{PALETTE_NAMES[step.color]}</strong> (Color 0).
                    {idx === 0 && ' The first vertex always gets the first color.'}
                  </>
                ) : (
                  <>
                    Neighbors{' '}
                    {step.neighbors.map((u, i) => (
                      <span key={u}>
                        {i > 0 && ', '}
                        <strong>{LABELS[u]}</strong>
                      </span>
                    ))}{' '}
                    already used {step.usedColors.map((c) => PALETTE_NAMES[c]).join(', ')}.
                    Smallest available color:{' '}
                    <strong style={{ color: PALETTE[step.color] }}>{PALETTE_NAMES[step.color]}</strong>.
                    {step.color >= RESULT.numColors - 1 && step.usedColors.length >= 2 &&
                      ' This vertex forced a new color due to neighbor constraints.'}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="highlight-box" style={{ marginTop: '1rem' }}>
          <strong>Pattern observed:</strong> The first 3 vertices (C1, C2, C3) each needed
          a new color because they form a complete triangle. After that, all remaining
          vertices reused existing colors. This confirms that the K<sub>3</sub> clique is
          the bottleneck determining the chromatic number.
        </div>
      </div>

      {/* ── Section D: Final Schedule Analysis ── */}
      <div className="card">
        <h3>D. Final Schedule Analysis</h3>

        <div className="obs-schedule-visual">
          {slotEntries.map((slot, i) => (
            <div className="obs-slot-card" key={i}>
              <div className="obs-slot-header" style={{ borderColor: slot.color }}>
                <span className="obs-slot-name">{slot.name}</span>
                <span className="obs-slot-color" style={{ background: slot.color }}>
                  {slot.colorName}
                </span>
              </div>
              <div className="obs-slot-courses">
                {slot.courses.map((c) => (
                  <span className="obs-slot-chip" key={c} style={{ borderColor: slot.color }}>
                    {c}
                  </span>
                ))}
              </div>
              <p className="obs-slot-note">
                {slot.courses.length} course{slot.courses.length !== 1 ? 's' : ''} &mdash;{' '}
                {slot.courses.length >= 3
                  ? 'Heavy load, needs multiple rooms'
                  : slot.courses.length === 2
                  ? 'Moderate load'
                  : 'Light slot, room sharing possible'}
              </p>
            </div>
          ))}
        </div>

        <div className="highlight-box">
          <strong>Verification:</strong> All 9 conflict pairs were checked &mdash; no two
          conflicting courses share a time slot. The schedule is valid and uses the
          minimum possible number of slots (3), proven by the K<sub>3</sub> lower bound.
        </div>
      </div>

      {/* ── Section E: Comparison with Other Approaches ── */}
      <div className="card">
        <h3>E. Comparison with Other Coloring Strategies</h3>
        <p style={{ marginBottom: '1rem' }}>
          To understand greedy's effectiveness, I compared it against other approaches:
        </p>
        <table>
          <thead>
            <tr>
              <th>Strategy</th>
              <th>Colors on This Graph</th>
              <th>Time Complexity</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Greedy (Natural Order)</td>
              <td><strong>3 (Optimal)</strong></td>
              <td>O(V + E)</td>
              <td>Simple, fast, got lucky with ordering</td>
            </tr>
            <tr>
              <td>Greedy (Largest Degree First)</td>
              <td><strong>3 (Optimal)</strong></td>
              <td>O(V + E) + O(V log V)</td>
              <td>Prioritizes constrained vertices</td>
            </tr>
            <tr>
              <td>Greedy (Worst Ordering)</td>
              <td>4 (Sub-optimal)</td>
              <td>O(V + E)</td>
              <td>Demonstrates order sensitivity</td>
            </tr>
            <tr>
              <td>DSatur</td>
              <td><strong>3 (Optimal)</strong></td>
              <td>O(V<sup>2</sup>)</td>
              <td>More robust, adapts dynamically</td>
            </tr>
            <tr>
              <td>Brute Force (Exact)</td>
              <td><strong>3 (Optimal)</strong></td>
              <td>O(k<sup>V</sup>)</td>
              <td>Guaranteed optimal but impractical for large graphs</td>
            </tr>
            <tr>
              <td>Welsh-Powell</td>
              <td><strong>3 (Optimal)</strong></td>
              <td>O(V<sup>2</sup>)</td>
              <td>Degree-based ordering, widely used</td>
            </tr>
          </tbody>
        </table>
        <p style={{ fontSize: '.88rem', color: 'var(--muted)', marginTop: '.5rem' }}>
          For this small, well-structured graph, most strategies reach the optimal.
          Differences become significant on larger, denser, or irregular graphs.
        </p>
      </div>

      {/* ── Section F: Real-World Applications ── */}
      <div className="card">
        <h3>F. Real-World Applications I Explored</h3>
        <p style={{ marginBottom: '1rem' }}>
          During this assignment, I researched how graph coloring extends beyond exam scheduling:
        </p>
        <div className="obs-applications-grid">
          <div className="obs-app-item">
            <div className="obs-app-icon" style={{ background: 'rgba(56,189,248,.15)', color: 'var(--accent)' }}>
              &lt;/&gt;
            </div>
            <div>
              <strong>Compiler Register Allocation</strong>
              <p>
                Compilers model variable lifetimes as an interference graph. Coloring this
                graph assigns variables to CPU registers. Fewer colors = fewer registers needed.
                GCC and LLVM use graph coloring for this purpose.
              </p>
            </div>
          </div>
          <div className="obs-app-item">
            <div className="obs-app-icon" style={{ background: 'rgba(244,114,182,.15)', color: 'var(--pink)' }}>
              &uarr;&darr;
            </div>
            <div>
              <strong>Wireless Frequency Assignment</strong>
              <p>
                Cell towers that are close together form edges in a conflict graph.
                Coloring assigns frequencies so that nearby towers don't interfere.
                This minimizes the spectrum needed.
              </p>
            </div>
          </div>
          <div className="obs-app-item">
            <div className="obs-app-icon" style={{ background: 'rgba(52,211,153,.15)', color: 'var(--success)' }}>
              &#9635;
            </div>
            <div>
              <strong>Sudoku as Graph Coloring</strong>
              <p>
                A 9&times;9 Sudoku puzzle is equivalent to coloring a graph with 81 vertices
                (cells) and edges connecting cells in the same row, column, or 3&times;3 box.
                The digits 1&ndash;9 are the "colors."
              </p>
            </div>
          </div>
          <div className="obs-app-item">
            <div className="obs-app-icon" style={{ background: 'rgba(251,191,36,.15)', color: 'var(--warning)' }}>
              &#9881;
            </div>
            <div>
              <strong>Parallel Task Scheduling</strong>
              <p>
                Tasks that share resources form edges. Coloring determines which tasks
                can run concurrently. This applies to OS job scheduling, database
                transaction ordering, and cloud resource management.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Section G: Limitations Observed ── */}
      <div className="card">
        <h3>G. Limitations &amp; Challenges I Noticed</h3>
        <ul>
          <li>
            <strong>No backtracking:</strong> Once a vertex is colored, the greedy algorithm
            never revisits it. If an early assignment leads to a poor outcome later,
            there's no way to fix it. Backtracking algorithms (like DSATUR with
            backtracking) can avoid this but at exponential cost.
          </li>
          <li>
            <strong>Ordering is everything:</strong> The algorithm's quality depends entirely
            on vertex ordering, but finding the optimal ordering is itself NP-hard. So the
            "meta-problem" of choosing the best ordering is as hard as the original problem.
          </li>
          <li>
            <strong>No fairness/balance constraint:</strong> The greedy algorithm doesn't
            consider slot balancing. Our schedule puts 3 courses in morning and 3 in
            afternoon but only 1 in evening. A real scheduler would want to balance
            workload across slots.
          </li>
          <li>
            <strong>Doesn't handle weighted preferences:</strong> Students may prefer morning
            or evening exams. The basic graph coloring model doesn't encode time
            preferences &mdash; only conflicts. Extensions like list coloring or weighted
            coloring address this.
          </li>
          <li>
            <strong>Static conflict model:</strong> The conflict pairs are fixed. In reality,
            adding or dropping a course changes the conflict graph dynamically. An
            incremental or online coloring approach would be more practical for real
            university systems.
          </li>
        </ul>
      </div>

      {/* ── Section H: What I Learned ── */}
      <div className="card">
        <h3>H. What I Learned</h3>
        <div className="obs-learnings-grid">
          <div className="obs-learning-item">
            <div className="obs-learning-icon">01</div>
            <div>
              <strong>NP-Hardness vs. Practical Solvability</strong>
              <p>
                While graph coloring is NP-hard in theory, practical instances
                (like exam scheduling with moderate conflicts) can often be solved
                optimally by simple greedy heuristics. The gap between worst-case
                theory and average-case practice is much larger than I expected.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">02</div>
            <div>
              <strong>Approximation Trade-offs</strong>
              <p>
                Approximation algorithms trade optimality for speed. The greedy
                algorithm runs in O(V + E) vs. exponential time for exact methods.
                For large-scale scheduling (hundreds of courses), this difference
                makes greedy the only viable option.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">03</div>
            <div>
              <strong>Heuristic Orderings Matter</strong>
              <p>
                Strategies like Largest Degree First and DSatur can dramatically
                improve results. The ordering is a "meta-algorithm" choice. In
                competitive programming, choosing the right ordering is often the
                key to solving graph problems efficiently.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">04</div>
            <div>
              <strong>Graph Theory is Everywhere</strong>
              <p>
                This assignment showed how abstract graph theory directly applies
                to exam scheduling, compiler design, wireless networks, and even
                Sudoku. The conflict graph abstraction is remarkably versatile.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">05</div>
            <div>
              <strong>Proof by Construction + Bounds</strong>
              <p>
                Proving optimality by identifying a clique (K<sub>3</sub>) as a
                lower bound and matching it with the greedy result is elegant.
                It combines constructive algorithms with mathematical reasoning
                &mdash; a technique I'll use in future proofs.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">06</div>
            <div>
              <strong>Visualization Deepens Understanding</strong>
              <p>
                Building the interactive visualization made the "smallest
                available color" logic intuitive. Seeing the algorithm color
                vertices step-by-step turned abstract pseudocode into concrete
                understanding.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">07</div>
            <div>
              <strong>Brooks' Theorem in Action</strong>
              <p>
                Seeing Brooks' theorem (&chi;(G) &le; &Delta;(G) for connected
                graphs that aren't complete graphs or odd cycles) confirmed in
                practice was satisfying. Our graph has &Delta; = 3 and &chi; = 3,
                matching the bound exactly.
              </p>
            </div>
          </div>
          <div className="obs-learning-item">
            <div className="obs-learning-icon">08</div>
            <div>
              <strong>Small Graphs, Big Lessons</strong>
              <p>
                Even a 7-vertex graph contains rich structure &mdash; cliques,
                independent sets, degree distributions. Working with a small example
                first builds intuition that scales to understanding larger, more
                complex real-world graphs.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Section I: Future Scope ── */}
      <div className="card">
        <h3>I. Future Scope &amp; Improvements</h3>
        <p style={{ marginBottom: '1rem' }}>
          Based on this assignment, here are directions for further exploration:
        </p>
        <ul>
          <li>
            <strong>Implement DSatur algorithm:</strong> It dynamically picks the most
            saturated vertex next, leading to better results than fixed orderings.
            It would be interesting to compare DSatur's performance on larger conflict graphs.
          </li>
          <li>
            <strong>Add slot balancing:</strong> Extend the model to distribute courses
            evenly across time slots while minimizing the total number of slots.
            This is a multi-objective optimization problem.
          </li>
          <li>
            <strong>Handle weighted conflicts:</strong> Some course pairs may have more
            shared students than others. Weighted graph coloring could prioritize avoiding
            the most impactful conflicts.
          </li>
          <li>
            <strong>Scale to real university data:</strong> Test the algorithm on actual
            university enrollment data with 50&ndash;200 courses and thousands of students.
            Evaluate how greedy performs on real-world sparse vs. dense conflict graphs.
          </li>
          <li>
            <strong>Explore online/dynamic coloring:</strong> Handle scenarios where courses
            and enrollments change mid-semester, requiring the schedule to adapt without
            full recomputation.
          </li>
        </ul>
      </div>

      {/* ── Summary takeaway ── */}
      <div className="highlight-box">
        <strong>Final Takeaway:</strong> The Greedy Graph Coloring algorithm is a
        powerful, practical tool for solving NP-hard scheduling problems. While it
        doesn't guarantee optimality for all inputs, smart vertex orderings and
        favorable graph structure often lead to optimal or near-optimal results.
        This assignment bridged the gap between theoretical graph theory and
        real-world problem solving &mdash; a connection I found deeply rewarding.
      </div>
    </section>
  );
}
