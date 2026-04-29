import React, { useState } from 'react';
import './BreakdownDetails.css';

const MACHINES = [
  { id: 'press1',    label: 'Pressing Machine 1: P1' },
  { id: 'press2',    label: 'Pressing Machine 2: P2' },
  { id: 'forming1',  label: 'Forming Machine 1: F1'  },
  { id: 'forming2',  label: 'Forming Machine 2: F2'  },
  { id: 'forging',   label: 'Forging Machine: FM'    },
  { id: 'assembly',  label: 'Assembly Machine'        },
];

const REASONS = [
  {
    id: 'tool_change',
    label: 'Tool change',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="14" y1="50" x2="42" y2="22" stroke="#333" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="46" cy="18" r="8" stroke="#333" strokeWidth="4" fill="none"/>
        <line x1="10" y1="54" x2="14" y2="50" stroke="#333" strokeWidth="5" strokeLinecap="round"/>
        <path d="M30 12 L20 22 L32 34 L42 24" stroke="#555" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="8" y="46" width="6" height="12" rx="2" transform="rotate(-45 8 46)" fill="#333"/>
      </svg>
    ),
  },
  {
    id: 'machine_breakdown',
    label: 'Machine Breakdown',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="20" stroke="#333" strokeWidth="4"/>
        <path d="M32 12 C20 20 20 44 32 52 C44 44 44 20 32 12Z" stroke="#555" strokeWidth="3" fill="none"/>
        <line x1="12" y1="32" x2="52" y2="32" stroke="#333" strokeWidth="3"/>
        <path d="M32 44 L28 54 L32 52 L36 54 Z" fill="#e74c3c"/>
        <circle cx="32" cy="38" r="3" fill="#e74c3c"/>
      </svg>
    ),
  },
  {
    id: 'monthly_pm',
    label: 'Monthly PM',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="28" cy="20" r="10" stroke="#333" strokeWidth="3.5" fill="none"/>
        <path d="M10 54 C10 42 46 42 46 54" stroke="#333" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <rect x="38" y="24" width="18" height="24" rx="2" stroke="#555" strokeWidth="3" fill="none"/>
        <line x1="42" y1="31" x2="52" y2="31" stroke="#555" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="42" y1="36" x2="52" y2="36" stroke="#555" strokeWidth="2.5" strokeLinecap="round"/>
        <polyline points="42,41 44,43 48,39" stroke="#27ae60" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'qc_issues',
    label: 'QC Issues- correction',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="14" y="10" width="28" height="36" rx="3" stroke="#333" strokeWidth="3.5" fill="none"/>
        <line x1="20" y1="20" x2="36" y2="20" stroke="#555" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="20" y1="27" x2="36" y2="27" stroke="#555" strokeWidth="2.5" strokeLinecap="round"/>
        <line x1="20" y1="34" x2="30" y2="34" stroke="#555" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="46" cy="46" r="12" fill="#e74c3c"/>
        <line x1="46" y1="39" x2="46" y2="47" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="46" cy="51" r="1.5" fill="white"/>
      </svg>
    ),
  },
  {
    id: 'waiting_rm',
    label: 'Waiting for RM',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="28" r="14" stroke="#333" strokeWidth="3.5" fill="none"/>
        <polyline points="32,20 32,28 38,32" stroke="#333" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="10" y="44" width="8" height="4" rx="1" fill="#555"/>
        <rect x="20" y="40" width="8" height="8" rx="1" fill="#555"/>
        <rect x="30" y="36" width="8" height="12" rx="1" fill="#555"/>
        <rect x="40" y="42" width="8" height="6" rx="1" fill="#555"/>
      </svg>
    ),
  },
  {
    id: 'power_cut',
    label: 'Power Cut',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="20" stroke="#333" strokeWidth="3.5" fill="none"/>
        <line x1="20" y1="20" x2="44" y2="44" stroke="#e74c3c" strokeWidth="4" strokeLinecap="round"/>
        <line x1="44" y1="20" x2="20" y2="44" stroke="#e74c3c" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'shift_change',
    label: 'Shift change - No operator',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="20" r="9" stroke="#333" strokeWidth="3.5" fill="none"/>
        <path d="M14 52 C14 38 50 38 50 52" stroke="#333" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        <circle cx="32" cy="32" r="24" stroke="#e74c3c" strokeWidth="4" fill="none"/>
        <line x1="12" y1="12" x2="52" y2="52" stroke="#e74c3c" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'other',
    label: 'Other',
    icon: (
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="22" stroke="#333" strokeWidth="3.5" fill="none"/>
        <line x1="20" y1="24" x2="44" y2="24" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
        <line x1="20" y1="32" x2="44" y2="32" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
        <line x1="20" y1="40" x2="36" y2="40" stroke="#333" strokeWidth="3" strokeLinecap="round"/>
      </svg>
    ),
  },
];

const BreakdownDetails = () => {
  const [selectedMachine, setSelectedMachine] = useState('press1');
  const [selectedReason, setSelectedReason]   = useState(null);
  const [startTime, setStartTime]             = useState('');
  const [endTime, setEndTime]                 = useState('');
  const [comment, setComment]                 = useState('');

  const currentMachine = MACHINES.find(m => m.id === selectedMachine);

  const handleSave = () => {
    if (!selectedReason || !startTime) {
      alert('Please fill in all required fields and select a breakdown reason.');
      return;
    }
    const record = { machine: currentMachine.label, reason: selectedReason, startTime, endTime, comment };
    const existing = JSON.parse(localStorage.getItem('breakdownRecords') || '[]');
    existing.push(record);
    localStorage.setItem('breakdownRecords', JSON.stringify(existing));
    alert('Breakdown record saved successfully!');
  };

  return (
    <div className="bd-page">
      <h2 className="bd-heading">Machine Breakdown Details</h2>

      {/* Machine Tabs */}
      <div className="bd-tabs">
        {MACHINES.map(m => (
          <button
            key={m.id}
            className={`bd-tab${selectedMachine === m.id ? ' bd-tab--active' : ''}`}
            onClick={() => setSelectedMachine(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Main Card */}
      <div className="bd-card">

        {/* Card Header Row */}
        <div className="bd-card-header">
          <span className="bd-machine-label">Machine: {currentMachine.label.split(':')[1]?.trim() || currentMachine.label}</span>
          <button className="bd-save-btn" onClick={handleSave}>Save</button>
        </div>

        {/* Time Inputs */}
        <div className="bd-time-row">
          <div className="bd-field">
            <label htmlFor="bd-start">Start Time:</label>
            <input id="bd-start" type="time" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </div>
          <div className="bd-field">
            <label htmlFor="bd-end">End Time:</label>
            <input id="bd-end" type="time" value={endTime} onChange={e => setEndTime(e.target.value)} />
          </div>
        </div>

        {/* Reason Grid */}
        <h3 className="bd-reasons-title">Machine Breakdown Reasons</h3>
        <div className="bd-reasons-grid">
          {REASONS.map(r => (
            <div
              key={r.id}
              className={`bd-reason-card${selectedReason === r.id ? ' bd-reason-card--selected' : ''}`}
              onClick={() => setSelectedReason(prev => prev === r.id ? null : r.id)}
            >
              <div className="bd-reason-icon">{r.icon}</div>
              <span className="bd-reason-label">{r.label}</span>
            </div>
          ))}
        </div>

        {/* Comment */}
        <div className="bd-comment-section">
          <label htmlFor="bd-comment" className="bd-comment-label">
            Comment <span className="bd-optional">(optional)</span>:
          </label>
          <textarea
            id="bd-comment"
            className="bd-comment-input"
            placeholder="Enter any additional details..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={3}
          />
        </div>

      </div>
    </div>
  );
};

export default BreakdownDetails;
