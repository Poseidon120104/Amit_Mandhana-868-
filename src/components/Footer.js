import React from 'react';
import generateReport from './ReportGenerator';

export default function Footer() {
  return (
    <footer>
      <div className="footer-content">
        <div className="footer-brand">
          Graph Theory and Applications -- Assignment
        </div>
        <div className="footer-student">
          <strong>Amit Mandhana</strong> | Registration No: 868 | 4th Year
        </div>
        <div className="footer-actions">
          <button className="btn btn-sm btn-download" onClick={generateReport}>
            Download Report PDF
          </button>
        </div>
      </div>
    </footer>
  );
}
