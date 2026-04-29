import React, { useState } from 'react';
import './RejectRework.css';

const MACHINES = [
  { id: 'press1',   label: 'Pressing Machine 1: P1' },
  { id: 'press2',   label: 'Pressing Machine 2: P2' },
  { id: 'forming1', label: 'Forming Machine 1: F1'  },
  { id: 'forming2', label: 'Forming Machine 2: F2'  },
  { id: 'forging',  label: 'Forging Machine: FM'    },
  { id: 'assembly', label: 'Assembly Machine'        },
];

/* ── Inline SVG icons representing each defect ── */
const IconBent = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <ellipse cx="40" cy="55" rx="30" ry="10" fill="#c0c0c0" stroke="#999" strokeWidth="2"/>
    <ellipse cx="40" cy="52" rx="30" ry="10" fill="#d8d8d8" stroke="#aaa" strokeWidth="2"/>
    <path d="M10 52 Q25 30 45 48 Q60 62 70 52" stroke="#888" strokeWidth="3" fill="none" strokeLinecap="round"/>
    <ellipse cx="40" cy="42" rx="30" ry="8" fill="#e8e8e8" stroke="#bbb" strokeWidth="1.5"/>
  </svg>
);
const IconDamage = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <rect x="10" y="20" width="60" height="40" rx="4" fill="#a0a8b0" stroke="#888" strokeWidth="2"/>
    <path d="M28 20 L22 45 L35 38 L30 60" stroke="#e74c3c" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M50 25 L55 50" stroke="#e74c3c" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <path d="M40 22 L38 58" stroke="#c0392b" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeDasharray="3 3"/>
  </svg>
);
const IconImpressionMark = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="28" fill="#4a4a4a" stroke="#333" strokeWidth="2"/>
    <circle cx="40" cy="40" r="20" fill="#3a3a3a"/>
    <circle cx="40" cy="40" r="12" fill="#555"/>
    <ellipse cx="33" cy="33" rx="4" ry="2" fill="#6a6a6a" transform="rotate(-30 33 33)"/>
    <path d="M30 48 Q40 52 50 48" stroke="#666" strokeWidth="1.5" fill="none"/>
  </svg>
);
const IconWarping = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="25" fill="#b0b0b0" stroke="#888" strokeWidth="2"/>
    <circle cx="40" cy="40" r="17" fill="#c8c8c8"/>
    <path d="M18 45 Q30 35 40 42 Q50 49 62 38" stroke="#777" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
    <ellipse cx="40" cy="40" rx="25" ry="6" fill="none" stroke="#999" strokeWidth="1.5" strokeDasharray="4 3"/>
  </svg>
);
const IconMeasurements = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <ellipse cx="40" cy="48" rx="32" ry="10" fill="#e0e0e0" stroke="#bbb" strokeWidth="2"/>
    <ellipse cx="40" cy="38" rx="32" ry="10" fill="#ebebeb" stroke="#ccc" strokeWidth="1.5"/>
    <line x1="12" y1="38" x2="12" y2="20" stroke="#e74c3c" strokeWidth="2" strokeDasharray="3 3"/>
    <line x1="68" y1="38" x2="68" y2="15" stroke="#e74c3c" strokeWidth="2" strokeDasharray="3 3"/>
    <line x1="8" y1="18" x2="72" y2="13" stroke="#e74c3c" strokeWidth="2" markerEnd="url(#arr)"/>
    <text x="38" y="11" fontSize="8" fill="#e74c3c" textAnchor="middle">≠</text>
  </svg>
);
const IconMisalignment = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="26" fill="#c8c8c8" stroke="#aaa" strokeWidth="2"/>
    <circle cx="40" cy="40" r="18" fill="#b8b8b8"/>
    <circle cx="40" cy="40" r="8"  fill="#a0a0a0"/>
    <line x1="40" y1="14" x2="40" y2="66" stroke="#e74c3c" strokeWidth="1.5" strokeDasharray="4 3"/>
    <line x1="14" y1="40" x2="66" y2="40" stroke="#e74c3c" strokeWidth="1.5" strokeDasharray="4 3"/>
    <circle cx="48" cy="34" r="5" fill="none" stroke="#e74c3c" strokeWidth="2"/>
  </svg>
);
const IconMaterialColor = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="26" fill="#8B4513" stroke="#6b3410" strokeWidth="2"/>
    <circle cx="40" cy="40" r="18" fill="#A0522D"/>
    <circle cx="40" cy="40" r="10" fill="#CD853F"/>
    <path d="M26 28 Q40 22 54 28" stroke="#D2691E" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <ellipse cx="33" cy="36" rx="4" ry="2" fill="#654321" opacity="0.6"/>
  </svg>
);
const IconOxidationMark = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="26" fill="#B8860B" stroke="#8B6914" strokeWidth="2"/>
    <circle cx="40" cy="40" r="18" fill="#DAA520"/>
    <circle cx="32" cy="35" r="6"  fill="#CD7F32" opacity="0.7"/>
    <circle cx="48" cy="44" r="5"  fill="#8B4513" opacity="0.6"/>
    <circle cx="38" cy="48" r="4"  fill="#A0522D" opacity="0.5"/>
  </svg>
);
const IconBurr = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <line x1="15" y1="55" x2="65" y2="55" stroke="#888" strokeWidth="8" strokeLinecap="round"/>
    <line x1="15" y1="48" x2="65" y2="48" stroke="#aaa" strokeWidth="3" strokeLinecap="round"/>
    <path d="M20 48 L17 38 M28 48 L25 35 M36 48 L34 33 M44 48 L42 35 M52 48 L50 38 M60 48 L58 40"
      stroke="#555" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const IconScratchMark = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="26" fill="#3a3a3a" stroke="#222" strokeWidth="2"/>
    <circle cx="40" cy="40" r="18" fill="#444"/>
    <circle cx="40" cy="40" r="10" fill="#555"/>
    <path d="M25 30 Q35 40 30 55" stroke="#ddd" strokeWidth="2" fill="none" strokeLinecap="round"/>
    <path d="M35 24 Q42 38 38 56" stroke="#ccc" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    <path d="M48 28 Q44 42 48 55" stroke="#bbb" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
  </svg>
);
const IconOilContent = () => (
  <svg viewBox="0 0 80 80" fill="none">
    <circle cx="40" cy="40" r="26" fill="#7a5c0a" stroke="#5a4008" strokeWidth="2"/>
    <circle cx="40" cy="40" r="18" fill="#9a7a1a"/>
    <ellipse cx="35" cy="35" rx="8" ry="4" fill="#c8a820" opacity="0.7" transform="rotate(-20 35 35)"/>
    <ellipse cx="48" cy="46" rx="6" ry="3" fill="#d4b030" opacity="0.6" transform="rotate(15 48 46)"/>
    <path d="M28 50 Q40 45 52 50" stroke="#c8a820" strokeWidth="2" fill="none" strokeLinecap="round"/>
  </svg>
);

const REJECT_REASONS = [
  { id: 'bent',            label: 'Bent',                      Icon: IconBent           },
  { id: 'damage',          label: 'Damage',                    Icon: IconDamage         },
  { id: 'impression_mark', label: 'Impression Mark',           Icon: IconImpressionMark },
  { id: 'warping',         label: 'Warping',                   Icon: IconWarping        },
  { id: 'measurements',    label: 'Measurements not matching', Icon: IconMeasurements   },
  { id: 'misalignment',    label: 'Misalignment',              Icon: IconMisalignment   },
  { id: 'material_color',  label: 'Material Color',            Icon: IconMaterialColor  },
  { id: 'oxidation_mark',  label: 'Oxidation Mark',            Icon: IconOxidationMark  },
  { id: 'burr',            label: 'Burr',                      Icon: IconBurr           },
];

const REWORK_REASONS = [
  { id: 'scratch_marks',   label: 'Scratch Marks',             Icon: IconScratchMark    },
  { id: 'oil_content',     label: 'Oil Content',               Icon: IconOilContent     },
];

const RejectRework = () => {
  const [selectedMachine, setSelectedMachine] = useState('press1');
  const [selectedReject,  setSelectedReject]  = useState(null);
  const [selectedRework,  setSelectedRework]  = useState(null);

  const currentMachine = MACHINES.find(m => m.id === selectedMachine);

  const toggleReject = (id) =>
    setSelectedReject(prev => prev === id ? null : id);

  const toggleRework = (id) =>
    setSelectedRework(prev => prev === id ? null : id);

  const buildRecord = () => ({
    machine:      currentMachine.label,
    timestamp:    new Date().toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    rejectReason: selectedReject,
    reworkReason: selectedRework,
  });

  const handleSave = () => {
    const records = JSON.parse(localStorage.getItem('rejectReworkRecords') || '[]');
    records.push(buildRecord());
    localStorage.setItem('rejectReworkRecords', JSON.stringify(records));
    alert('Record saved successfully!');
  };

  const handleSavePrint = () => {
    handleSave();
    window.print();
  };

  return (
    <div className="rr-page">
      <h2 className="rr-heading">Reject/ Rework Piece Catalogue</h2>

      {/* Machine Tabs */}
      <div className="rr-tabs">
        {MACHINES.map(m => (
          <button
            key={m.id}
            className={`rr-tab${selectedMachine === m.id ? ' rr-tab--active' : ''}`}
            onClick={() => setSelectedMachine(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Main Card */}
      <div className="rr-card">

        {/* Action Buttons */}
        <div className="rr-action-btns">
          <button className="rr-btn" onClick={handleSave}>Save</button>
          <button className="rr-btn rr-btn--outline" onClick={handleSavePrint}>Save And Print</button>
        </div>

        {/* Reject Reasons */}
        <h3 className="rr-section-title">Reject Reasons</h3>
        <div className="rr-grid">
          {REJECT_REASONS.map(({ id, label, Icon }) => (
            <div
              key={id}
              className={`rr-item${selectedReject === id ? ' rr-item--selected' : ''}`}
              onClick={() => toggleReject(id)}
            >
              <div className="rr-item-icon"><Icon /></div>
              <span className="rr-item-label">{label}</span>
            </div>
          ))}
        </div>

        {/* Rework Reasons */}
        <h3 className="rr-section-title">Rework Reasons</h3>
        <div className="rr-grid">
          {REWORK_REASONS.map(({ id, label, Icon }) => (
            <div
              key={id}
              className={`rr-item${selectedRework === id ? ' rr-item--selected' : ''}`}
              onClick={() => toggleRework(id)}
            >
              <div className="rr-item-icon"><Icon /></div>
              <span className="rr-item-label">{label}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default RejectRework;
