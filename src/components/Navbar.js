import React from 'react';

const NAV_ITEMS = [
  { id: 'exam', label: 'Exam Scheduling' },
  { id: 'demo', label: 'Live Demo' },
  { id: 'ordering', label: 'Ordering Lab' },
  { id: 'builder', label: 'Graph Builder' },
  { id: 'algorithm', label: 'Algorithm' },
  { id: 'approximation', label: 'Approximation' },
  { id: 'complexity', label: 'Complexity' },
  { id: 'observations', label: 'Observations' },
];

export default function Navbar({ active }) {
  return (
    <nav className="navbar">
      <ul>
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={active === item.id ? 'active' : ''}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
