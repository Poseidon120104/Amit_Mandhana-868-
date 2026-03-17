import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AlgorithmSection from './components/AlgorithmSection';
import ApproximationSection from './components/ApproximationSection';
import ComplexitySection from './components/ComplexitySection';
import ExamScheduling from './components/ExamScheduling';
import InteractiveDemo from './components/InteractiveDemo';
import OrderingLab from './components/OrderingLab';
import CustomGraphBuilder from './components/CustomGraphBuilder';
import ObservationsLearnings from './components/ObservationsLearnings';
import Footer from './components/Footer';

/* ── Graph Data ─────────────────────────────────── */
export const LABELS = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7'];
export const ADJ = [
  [1, 2],
  [0, 2, 3],
  [0, 1, 4],
  [1, 4, 5],
  [2, 3, 6],
  [3, 6],
  [4, 5],
];
export const PALETTE = [
  '#38bdf8', '#f472b6', '#34d399', '#fbbf24',
  '#a78bfa', '#fb923c', '#e879f9', '#f87171',
  '#2dd4bf', '#facc15',
];
export const PALETTE_NAMES = [
  'Sky Blue', 'Pink', 'Emerald', 'Amber',
  'Violet', 'Orange', 'Fuchsia', 'Red',
  'Teal', 'Yellow',
];
export const SLOT_NAMES = ['Slot A (Morning)', 'Slot B (Afternoon)', 'Slot C (Evening)', 'Slot D', 'Slot E'];

/* ── Greedy Coloring with custom ordering ────────── */
export function greedyColoring(adjList, order = null) {
  const n = adjList.length;
  const color = new Array(n).fill(-1);
  const steps = [];
  const ord = order || Array.from({ length: n }, (_, i) => i);

  for (const v of ord) {
    const usedColors = new Set();
    for (const u of adjList[v]) {
      if (color[u] !== -1) usedColors.add(color[u]);
    }
    let c = 0;
    while (usedColors.has(c)) c++;
    color[v] = c;
    steps.push({
      vertex: v,
      color: c,
      usedColors: [...usedColors],
      assignment: [...color],
      neighbors: adjList[v].filter((u) => color[u] !== -1),
    });
  }
  return { color, steps, numColors: new Set(color).size };
}

export const RESULT = greedyColoring(ADJ);

/* ── Positions for graph drawing ─────────────────── */
export const POSITIONS = [
  { x: 260, y: 50 },
  { x: 100, y: 150 },
  { x: 420, y: 150 },
  { x: 100, y: 300 },
  { x: 420, y: 300 },
  { x: 200, y: 420 },
  { x: 340, y: 420 },
];

function App() {
  const [activeSection, setActiveSection] = useState('algorithm');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll('section[id]').forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="app">
      <Navbar active={activeSection} />
      <Hero />
      <div className="container">
        <ExamScheduling />
        <InteractiveDemo />
        <OrderingLab />
        <CustomGraphBuilder />
        <AlgorithmSection />
        <ApproximationSection />
        <ComplexitySection />
        <ObservationsLearnings />
      </div>
      <Footer />
    </div>
  );
}

export default App;
