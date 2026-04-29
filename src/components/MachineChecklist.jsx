import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './MachineChecklist.css';

// ─── Status cycle: PENDING → OK → NOT_OK → PENDING ───────────────────────────
const STATUS_OPTIONS = ['PENDING', 'OK', 'NOT_OK'];
const STATUS_LABELS = { PENDING: 'Pending', OK: '✓ OK', NOT_OK: '✗ Not OK' };
const STATUS_COLORS = { PENDING: '#94a3b8', OK: '#22c55e', NOT_OK: '#ef4444' };

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtDateTime(iso) {
    if (!iso) return 'N/A';
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
        ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function nextStatus(curr) {
    const idx = STATUS_OPTIONS.indexOf(curr || 'PENDING');
    return STATUS_OPTIONS[(idx + 1) % STATUS_OPTIONS.length];
}

// ─── Component ────────────────────────────────────────────────────────────────
const MachineChecklist = () => {
    const { api, user } = useAuth();
    const loggedInName = user?.username || user?.name || user?.email || '';

    // ── State ─────────────────────────────────────────────────────────────────
    const [machines, setMachines] = useState([]);          // [{id, name, …}]
    const [summary, setSummary] = useState({});            // {machineId: 'COMPLETED'|'NOT_COMPLETED'}
    const [selectedMachine, setSelectedMachine] = useState('');
    const [checklistMeta, setChecklistMeta] = useState(null); // {checklist_loaded_at, last_saved_on, checklist_status}
    const [items, setItems] = useState([]);                // checklist rows from API
    const [itemState, setItemState] = useState({});        // {itemId: {status, comments}}
    const [cellIncharge, setCellIncharge] = useState('');
    const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
    const [loadingMachines, setLoadingMachines] = useState(true);
    const [loadingChecklist, setLoadingChecklist] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const toastTimer = useRef(null);

    // ── Toast helper ─────────────────────────────────────────────────────────
    const showToast = useCallback((message, type = 'success') => {
        if (toastTimer.current) clearTimeout(toastTimer.current);
        setToast({ visible: true, message, type });
        toastTimer.current = setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500);
    }, []);

    // ── Load machines + summary on mount ──────────────────────────────────────
    useEffect(() => {
        const fetchInitial = async () => {
            setLoadingMachines(true);
            try {
                const [checklistRes, summaryRes] = await Promise.all([
                    api.get('/checklist'),
                    api.get('/checklist/summary'),
                ]);

                // /checklist returns grouped by machine; keys are machineIds
                // shape: { machineId: { machine: {…}, items: […] }, … }
                // OR it might return an array — handle both
                const raw = checklistRes.data;
                let machineList = [];
                if (Array.isArray(raw)) {
                    machineList = raw;
                } else {
                    // object keyed by machineId
                    machineList = Object.entries(raw).map(([id, val]) => ({
                        id,
                        name: val?.machine?.name || val?.machine?.machine_id || id,
                        ...val?.machine,
                    }));
                }
                setMachines(machineList);

                // summary: [{machine_id, checklist_status}] or {machineId: status}
                const summaryRaw = summaryRes.data;
                const summaryMap = {};
                if (Array.isArray(summaryRaw)) {
                    summaryRaw.forEach(s => { summaryMap[s.machine_id] = s.checklist_status; });
                } else {
                    Object.assign(summaryMap, summaryRaw);
                }
                setSummary(summaryMap);
            } catch (err) {
                setError('Failed to load machine list. Check your connection.');
                console.error(err);
            } finally {
                setLoadingMachines(false);
            }
        };
        fetchInitial();
    }, [api]);

    // ── Load checklist when machine selected ───────────────────────────────────
    useEffect(() => {
        if (!selectedMachine) {
            setItems([]);
            setItemState({});
            setChecklistMeta(null);
            return;
        }

        const fetchChecklist = async () => {
            setLoadingChecklist(true);
            setError('');
            try {
                const { data } = await api.get(`/checklist/${selectedMachine}`);
                // Expected shape: { machine: {…}, items: […], checklist_loaded_at, last_saved_on, checklist_status }
                const fetchedItems = data.items || [];
                setItems(fetchedItems);
                setChecklistMeta({
                    checklist_loaded_at: data.checklist_loaded_at,
                    last_saved_on: data.last_saved_on,
                    checklist_status: data.checklist_status,
                });
                // Build local item state from existing data
                const stateMap = {};
                fetchedItems.forEach(item => {
                    stateMap[item.id] = {
                        status: item.status || 'PENDING',
                        comments: item.comments || '',
                    };
                });
                setItemState(stateMap);
                // Pre-fill cell incharge if available
                if (fetchedItems[0]?.cell_incharge_name) {
                    setCellIncharge(fetchedItems[0].cell_incharge_name);
                }
            } catch (err) {
                setError(err.response?.status === 404
                    ? 'Machine not found on the server.'
                    : 'Failed to load checklist. Please try again.');
                console.error(err);
            } finally {
                setLoadingChecklist(false);
            }
        };

        fetchChecklist();
    }, [selectedMachine, api]);

    // ── Status cycle click ──────────────────────────────────────────────────
    const cycleStatus = (itemId) => {
        setItemState(prev => ({
            ...prev,
            [itemId]: { ...prev[itemId], status: nextStatus(prev[itemId]?.status) },
        }));
    };

    const handleComment = (itemId, text) => {
        setItemState(prev => ({
            ...prev,
            [itemId]: { ...prev[itemId], comments: text },
        }));
    };

    // ── Save progress ──────────────────────────────────────────────────────
    const handleSave = async () => {
        if (!selectedMachine) {
            showToast('Please select a machine first.', 'error');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                operator_name: loggedInName,
                cell_incharge_name: cellIncharge,
                items: items.map(item => ({
                    id: item.id,
                    checkpoint: item.checkpoint,
                    status: itemState[item.id]?.status || 'PENDING',
                    comments: itemState[item.id]?.comments || '',
                })),
            };

            const { data } = await api.put(`/checklist/${selectedMachine}/progress`, payload);

            // Update meta from response if available
            if (data.last_saved_on || data.checklist_status) {
                setChecklistMeta(prev => ({
                    ...prev,
                    last_saved_on: data.last_saved_on || new Date().toISOString(),
                    checklist_status: data.checklist_status || prev?.checklist_status,
                }));
            } else {
                // Optimistically update last_saved_on
                setChecklistMeta(prev => ({
                    ...prev,
                    last_saved_on: new Date().toISOString(),
                }));
            }

            // Refresh summary badge
            try {
                const summaryRes = await api.get('/checklist/summary');
                const summaryRaw = summaryRes.data;
                const summaryMap = {};
                if (Array.isArray(summaryRaw)) {
                    summaryRaw.forEach(s => { summaryMap[s.machine_id] = s.checklist_status; });
                } else {
                    Object.assign(summaryMap, summaryRaw);
                }
                setSummary(summaryMap);
            } catch { /* summary refresh failure is non-critical */ }

            showToast('Progress saved successfully!', 'success');
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to save. Please try again.';
            showToast(msg, 'error');
        } finally {
            setSaving(false);
        }
    };

    // ── Derived ────────────────────────────────────────────────────────────
    const completedCount = items.filter(i => itemState[i.id]?.status === 'OK').length;
    const totalCount = items.length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const overallStatus = checklistMeta?.checklist_status || 'NOT_COMPLETED';

    // ── Render ──────────────────────────────────────────────────────────────
    return (
        <div className="mc-root" style={{ position: 'relative' }}>

            {/* ── Toast Notification ─────────────────────────────────────── */}
            {toast.visible && (
                <div className={`mc-toast mc-toast--${toast.type}`}>
                    <span className="mc-toast-icon">{toast.type === 'success' ? '✓' : '⚠'}</span>
                    {toast.message}
                </div>
            )}

            {/* ── Header ─────────────────────────────────────────────────── */}
            <div className="mc-header">
                <div className="mc-header-text">
                    <h1 className="mc-title">ACPL Press Machine Daily Check Sheet</h1>
                    <p className="mc-doc-info">Doc. No.: F-MNT-01 · Rev. No: 00 · Effective Date: 02/05/2022 · Make &amp; Model: KRATOS</p>
                </div>
                {checklistMeta && (
                    <div className={`mc-status-badge mc-status-badge--${overallStatus === 'COMPLETED' ? 'done' : 'pending'}`}>
                        {overallStatus === 'COMPLETED' ? '✓ Completed' : '⏳ Not Completed'}
                    </div>
                )}
            </div>

            {/* ── Meta timestamps ────────────────────────────────────────── */}
            {checklistMeta && (
                <div className="mc-timestamps">
                    <span><strong>Loaded At:</strong> {fmtDateTime(checklistMeta.checklist_loaded_at)}</span>
                    <span><strong>Last Saved:</strong> {fmtDateTime(checklistMeta.last_saved_on)}</span>
                </div>
            )}

            {/* ── Signature / Header Fields ───────────────────────────────── */}
            <div className="mc-sig-row">
                <div className="mc-field-group">
                    <label htmlFor="mc-operator">Operator Name</label>
                    <input
                        id="mc-operator"
                        type="text"
                        value={loggedInName}
                        readOnly
                        className="mc-input mc-input--readonly"
                        placeholder="—"
                    />
                </div>

                <div className="mc-field-group">
                    <label htmlFor="mc-machine">Select Machine</label>
                    {loadingMachines ? (
                        <div className="mc-input mc-skeleton">Loading machines…</div>
                    ) : (
                        <select
                            id="mc-machine"
                            className="mc-input mc-select"
                            value={selectedMachine}
                            onChange={e => setSelectedMachine(e.target.value)}
                        >
                            <option value="">— Select a machine —</option>
                            {machines.map(m => {
                                const machineId = m.machine_id || m.id;
                                const machineName = m.name || m.machine_id || machineId;
                                const st = summary[machineId];
                                return (
                                    <option key={machineId} value={machineId}>
                                        {machineName}{st === 'COMPLETED' ? ' ✓' : st === 'NOT_COMPLETED' ? ' ⏳' : ''}
                                    </option>
                                );
                            })}
                        </select>
                    )}
                </div>

                <div className="mc-field-group">
                    <label htmlFor="mc-cellincharge">Cell Incharge Name</label>
                    <input
                        id="mc-cellincharge"
                        type="text"
                        className="mc-input"
                        placeholder="Enter name"
                        value={cellIncharge}
                        onChange={e => setCellIncharge(e.target.value)}
                    />
                </div>
            </div>

            {/* ── Error message ────────────────────────────────────────────── */}
            {error && <div className="mc-error">{error}</div>}

            {/* ── Progress bar (shown when machine selected) ──────────────── */}
            {selectedMachine && !loadingChecklist && items.length > 0 && (
                <div className="mc-progress-bar-wrap">
                    <div className="mc-progress-label">
                        <span>Progress</span>
                        <span>{completedCount}/{totalCount} items OK ({progressPct}%)</span>
                    </div>
                    <div className="mc-progress-track">
                        <div
                            className="mc-progress-fill"
                            style={{ width: `${progressPct}%`, background: progressPct === 100 ? '#22c55e' : '#924444' }}
                        />
                    </div>
                </div>
            )}

            {/* ── Checklist Table ──────────────────────────────────────────── */}
            {loadingChecklist ? (
                <div className="mc-loading">
                    <div className="mc-spinner" />
                    <span>Loading checklist…</span>
                </div>
            ) : selectedMachine && items.length === 0 && !error ? (
                <div className="mc-empty">
                    <span>🗒️</span>
                    <p>No checklist items found for this machine.</p>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                        Ask your supervisor to set up a generic checklist template.
                    </p>
                </div>
            ) : !selectedMachine ? (
                <div className="mc-empty">
                    <span>🏭</span>
                    <p>Select a machine above to view its checklist.</p>
                </div>
            ) : (
                <div className="mc-table-wrap">
                    <table className="mc-table">
                        <thead>
                            <tr>
                                <th style={{ width: '4%' }}>#</th>
                                <th style={{ width: '12%' }}>Checkpoint</th>
                                <th style={{ width: '30%' }}>Description</th>
                                <th style={{ width: '12%' }}>Specification / Method</th>
                                <th style={{ width: '8%' }}>Image</th>
                                <th style={{ width: '10%' }}>Timing</th>
                                <th style={{ width: '10%' }}>Status</th>
                                <th style={{ width: '14%' }}>Comments</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item, idx) => {
                                const st = itemState[item.id]?.status || 'PENDING';
                                const isOk = st === 'OK';
                                const isNok = st === 'NOT_OK';
                                return (
                                    <tr key={item.id} className={isOk ? 'mc-row--ok' : isNok ? 'mc-row--nok' : ''}>
                                        <td className="mc-cell-center mc-cell-num">{idx + 1}</td>
                                        <td className="mc-cell-center mc-cell-checkpoint">
                                            <strong>{item.checkpoint}</strong>
                                        </td>
                                        <td className="mc-cell-left mc-cell-desc">{item.description || '—'}</td>
                                        <td className="mc-cell-center">
                                            {item.specification || item.method || '—'}
                                        </td>
                                        <td className="mc-cell-center mc-cell-image">
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.checkpoint}
                                                    className="mc-item-image"
                                                    onError={e => { e.target.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <span className="mc-no-image">—</span>
                                            )}
                                        </td>
                                        <td className="mc-cell-center mc-cell-timing">{item.timing || '—'}</td>
                                        <td className="mc-cell-center mc-cell-status">
                                            <button
                                                className={`mc-status-btn mc-status-btn--${st.toLowerCase()}`}
                                                onClick={() => cycleStatus(item.id)}
                                                title="Click to cycle: Pending → OK → Not OK"
                                                style={{ background: STATUS_COLORS[st] }}
                                            >
                                                {STATUS_LABELS[st]}
                                            </button>
                                        </td>
                                        <td className="mc-cell-comment">
                                            <textarea
                                                className="mc-comment-box"
                                                placeholder="Comments…"
                                                value={itemState[item.id]?.comments || ''}
                                                onChange={e => handleComment(item.id, e.target.value)}
                                                rows={2}
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ── Save Button ──────────────────────────────────────────────── */}
            {selectedMachine && items.length > 0 && (
                <button
                    className={`mc-save-btn${saving ? ' mc-save-btn--saving' : ''}`}
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? (
                        <><span className="mc-btn-spinner" /> Saving…</>
                    ) : (
                        '💾  Save Progress'
                    )}
                </button>
            )}
        </div>
    );
};

export default MachineChecklist;
