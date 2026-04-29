import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './ManufacturingRouter.css';

const DEFAULT_MACHINES = [
  'Press Machine 1',
  'Press Machine 2',
  'Press Machine 3',
  'Press Machine 4',
  'Press Machine 5',
];

const STORAGE_KEY_MACHINES = 'mrMachineOptions';

const ManufacturingRouter = () => {
  const { user } = useAuth();
  const operatorName = user?.username || user?.name || user?.email || '';

  const [formData, setFormData] = useState({
    machine: '',
    partDescription: '',
    quantity: '',
    shopOrderNumber: '',
    pressDurationStart: '',
    pressDurationEnd: '',
  });
  const [savedEntries, setSavedEntries] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [toast, setToast] = useState(null);

  // ── Machine management state ──
  const [machines, setMachines] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_MACHINES);
      return stored ? JSON.parse(stored) : DEFAULT_MACHINES;
    } catch { return DEFAULT_MACHINES; }
  });
  const [showMgr, setShowMgr]         = useState(false);
  const [newMachine, setNewMachine]   = useState('');
  const [editIdx, setEditIdx]         = useState(null);   // index being renamed
  const [editName, setEditName]       = useState('');
  const addInputRef                   = useRef(null);

  // Persist machines list to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MACHINES, JSON.stringify(machines));
  }, [machines]);

  const handleAddMachine = () => {
    const name = newMachine.trim();
    if (!name) return;
    if (machines.includes(name)) {
      showToast('Machine already exists.', 'error'); return;
    }
    setMachines(prev => [...prev, name]);
    setNewMachine('');
    showToast(`"${name}" added.`, 'success');
    addInputRef.current?.focus();
  };

  const handleStartEdit = (idx) => {
    setEditIdx(idx);
    setEditName(machines[idx]);
  };

  const handleSaveEdit = (idx) => {
    const name = editName.trim();
    if (!name) { setEditIdx(null); return; }
    if (machines.includes(name) && machines[idx] !== name) {
      showToast('A machine with that name already exists.', 'error'); return;
    }
    const updated = machines.map((m, i) => (i === idx ? name : m));
    // If the renamed machine was selected in the form, update selection
    if (formData.machine === machines[idx]) {
      setFormData(prev => ({ ...prev, machine: name }));
    }
    setMachines(updated);
    setEditIdx(null);
    showToast('Machine renamed.', 'success');
  };

  const handleDeleteMachine = (idx) => {
    const name = machines[idx];
    // Deselect from form if it was chosen
    if (formData.machine === name) {
      setFormData(prev => ({ ...prev, machine: '' }));
    }
    setMachines(prev => prev.filter((_, i) => i !== idx));
    showToast(`"${name}" removed.`, 'success');
  };



  // ── Load saved entries from localStorage ──
  useEffect(() => {
    const stored = localStorage.getItem('manufacturingRouterEntries');
    if (stored) {
      try { setSavedEntries(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  // ── Set default start time (current date-time) ──
  useEffect(() => {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const day = pad(now.getDate());
    const month = pad(now.getMonth() + 1);
    const year = now.getFullYear();
    let hours = now.getHours();
    const minutes = pad(now.getMinutes());
    const amPm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const formatted = `${day}-${month}-${year} ${pad(hours)}:${minutes} ${amPm}`;
    setFormData((prev) => ({ ...prev, pressDurationStart: formatted }));
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Send: log to console and alert ──
  const handleSend = (e) => {
    e.preventDefault();

    if (!formData.machine) {
      showToast('Please select a machine.', 'error');
      return;
    }

    console.log('--- Form Submitted ---');
    console.log('Operator:', operatorName);
    console.log('Machine:', formData.machine);
    console.log('Part Description:', formData.partDescription);
    console.log('Quantity:', formData.quantity);
    console.log('Shop Order Number:', formData.shopOrderNumber);
    console.log('Press Duration Start:', formData.pressDurationStart);
    console.log('Press Duration End:', formData.pressDurationEnd);
    console.log('----------------------');

    alert('Success!');

    // Reset form (keep start time)
    setFormData((prev) => ({
      machine: '',
      partDescription: '',
      quantity: '',
      shopOrderNumber: '',
      pressDurationStart: prev.pressDurationStart,
      pressDurationEnd: '',
    }));
  };

  const handleShowDetails = () => {
    setShowDetails((prev) => !prev);
  };

  const handleDeleteEntry = (id) => {
    const updated = savedEntries.filter((e) => e.id !== id);
    setSavedEntries(updated);
    localStorage.setItem('manufacturingRouterEntries', JSON.stringify(updated));
    showToast('Entry deleted.');
  };

  return (
    <div className="mr-page">
      <div className="mr-form-container">
        {/* Toast notification */}
        {toast && (
          <div className={`mr-toast ${toast.type === 'error' ? 'mr-toast-error' : 'mr-toast-success'}`}>
            {toast.message}
          </div>
        )}

        {/* Operator name badge */}
        {operatorName && (
          <div className="mr-operator-badge">
            <span className="mr-operator-icon">👤</span>
            <span>Operator: <strong>{operatorName}</strong></span>
          </div>
        )}

        <h1 className="mr-title">Manufacturing Router Details</h1>

        <form className="mr-form" onSubmit={handleSend} id="manufacturing-router-form">
          {/* Select the Machine */}
          <div className="mr-field">
            <label htmlFor="mr-machine">Select the Machine:</label>
            <select
              id="mr-machine"
              name="machine"
              value={formData.machine}
              onChange={handleChange}
              className="mr-input mr-select"
            >
              <option value="">Select</option>
              {machines.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            {/* ── Manage Machines toggle ── */}
            <button
              type="button"
              className="mr-mgr-toggle"
              onClick={() => setShowMgr(p => !p)}
              id="mr-manage-machines-btn"
            >
              <span className="mr-mgr-toggle-icon">{showMgr ? '▲' : '⚙'}</span>
              {showMgr ? 'Close Machine Manager' : 'Manage Machines'}
            </button>

            {/* ── Machine manager panel ── */}
            {showMgr && (
              <div className="mr-mgr-panel" id="mr-machine-manager-panel">
                <p className="mr-mgr-hint">Add, rename, or remove machines from the list.</p>

                {/* Machine rows */}
                <ul className="mr-mgr-list">
                  {machines.map((m, idx) => (
                    <li key={idx} className="mr-mgr-item">
                      {editIdx === idx ? (
                        /* Rename mode */
                        <>
                          <input
                            className="mr-mgr-edit-input"
                            value={editName}
                            onChange={e => setEditName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleSaveEdit(idx);
                              if (e.key === 'Escape') setEditIdx(null);
                            }}
                            autoFocus
                          />
                          <button
                            type="button"
                            className="mr-mgr-btn mr-mgr-btn-save"
                            onClick={() => handleSaveEdit(idx)}
                            title="Save name"
                          >✓</button>
                          <button
                            type="button"
                            className="mr-mgr-btn mr-mgr-btn-cancel"
                            onClick={() => setEditIdx(null)}
                            title="Cancel"
                          >✕</button>
                        </>
                      ) : (
                        /* Normal row */
                        <>
                          <span className="mr-mgr-name">{m}</span>
                          <button
                            type="button"
                            className="mr-mgr-btn mr-mgr-btn-edit"
                            onClick={() => handleStartEdit(idx)}
                            title="Rename"
                          >✏</button>
                          <button
                            type="button"
                            className="mr-mgr-btn mr-mgr-btn-del"
                            onClick={() => handleDeleteMachine(idx)}
                            title="Delete"
                          >🗑</button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>

                {/* Add new machine */}
                <div className="mr-mgr-add-row">
                  <input
                    ref={addInputRef}
                    id="mr-add-machine-input"
                    className="mr-mgr-add-input"
                    placeholder="New machine name…"
                    value={newMachine}
                    onChange={e => setNewMachine(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddMachine(); }}
                  />
                  <button
                    type="button"
                    id="mr-add-machine-btn"
                    className="mr-mgr-btn-add"
                    onClick={handleAddMachine}
                  >+ Add</button>
                </div>
              </div>
            )}
          </div>

          {/* Part Description */}
          <div className="mr-field">
            <label htmlFor="mr-partDescription">Part Description:</label>
            <input
              id="mr-partDescription"
              name="partDescription"
              type="text"
              placeholder="Scan the Part Description"
              value={formData.partDescription}
              onChange={handleChange}
              className="mr-input"
            />
          </div>

          {/* Quantity */}
          <div className="mr-field">
            <label htmlFor="mr-quantity">Quantity (should match last bit of part description):</label>
            <input
              id="mr-quantity"
              name="quantity"
              type="text"
              placeholder="Scan the quantity"
              value={formData.quantity}
              onChange={handleChange}
              className="mr-input"
            />
          </div>

          {/* Shop Order Number */}
          <div className="mr-field">
            <label htmlFor="mr-shopOrderNumber">Shop Order Number:</label>
            <input
              id="mr-shopOrderNumber"
              name="shopOrderNumber"
              type="text"
              placeholder="Enter the shop order number"
              value={formData.shopOrderNumber}
              onChange={handleChange}
              className="mr-input"
            />
          </div>

          {/* Press Duration */}
          <div className="mr-field">
            <label>Press Duration:</label>
            <input
              type="text"
              value={formData.pressDurationStart}
              className="mr-input mr-input-readonly"
              readOnly
              tabIndex={-1}
            />
            <input
              id="mr-pressDurationEnd"
              name="pressDurationEnd"
              type="datetime-local"
              value={formData.pressDurationEnd}
              onChange={handleChange}
              className="mr-input mr-input-datetime"
            />
          </div>

          {/* Action buttons */}
          <div className="mr-actions">
            <button type="submit" className="mr-btn mr-btn-send" id="mr-send-btn">
              Send
            </button>
            <button
              type="button"
              className="mr-btn mr-btn-details"
              id="mr-show-details-btn"
              onClick={handleShowDetails}
            >
              {showDetails ? 'Hide Details' : 'Show Details'}
            </button>
          </div>
        </form>

        {/* Saved entries table */}
        {showDetails && (
          <div className="mr-details-section">
            <h2 className="mr-details-title">Saved Entries</h2>
            {savedEntries.length === 0 ? (
              <p className="mr-no-entries">No entries saved yet.</p>
            ) : (
              <div className="mr-table-wrapper">
                <table className="mr-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Machine</th>
                      <th>Part Description</th>
                      <th>Qty</th>
                      <th>Shop Order</th>
                      <th>Start</th>
                      <th>End</th>
                      <th>Operator</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {savedEntries.map((entry, idx) => (
                      <tr key={entry.id}>
                        <td>{idx + 1}</td>
                        <td>{entry.machine}</td>
                        <td>{entry.partDescription || '—'}</td>
                        <td>{entry.quantity || '—'}</td>
                        <td>{entry.shopOrderNumber || '—'}</td>
                        <td>{entry.pressDurationStart || '—'}</td>
                        <td>{entry.pressDurationEnd ? new Date(entry.pressDurationEnd).toLocaleString() : '—'}</td>
                        <td>{entry.operatorName}</td>
                        <td>
                          <button
                            className="mr-btn-delete"
                            onClick={() => handleDeleteEntry(entry.id)}
                            title="Delete entry"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManufacturingRouter;
