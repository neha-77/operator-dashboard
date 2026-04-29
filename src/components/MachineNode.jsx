import React from 'react';
import { Settings, Trash2, Edit, Play } from 'lucide-react';
import './MachineNode.css';

const MachineNode = ({ machine, onMouseDown, onEdit, onDelete, onStart }) => {
    const handleMouseDown = (e) => {
        // Prevent default to avoid text selection issues while dragging
        e.preventDefault();
        onMouseDown(e, machine.id);
    };

    return (
        <div 
            className={`machine-node status-${machine.status}`}
            style={{ 
                left: `${machine.position.x}px`, 
                top: `${machine.position.y}px` 
            }}
            onMouseDown={handleMouseDown}
        >
            <div className="machine-header">
                <div className="machine-icon">
                    {machine.image ? (
                        <img src={machine.image} alt={machine.name} style={{ width: '24px', height: '24px', borderRadius: '4px', objectFit: 'cover' }} />
                    ) : (
                        <Settings size={16} />
                    )}
                </div>
                <span className="machine-name">{machine.name}</span>
            </div>
            
            <div className="machine-body">
                <span className={`status-indicator status-${machine.status}`}>
                    {machine.status === 'running' ? 'Running' : machine.status === 'stopped' ? 'Stopped' : 'Idle'}
                </span>
            </div>

            <div className="machine-actions">
                {machine.status !== 'running' && (
                    <button 
                        className="icon-btn start-btn" 
                        onClick={(e) => { e.stopPropagation(); onStart(machine); }}
                        title="Start Machine"
                    >
                        <Play size={14} />
                    </button>
                )}
                <button 
                    className="icon-btn edit-btn" 
                    onClick={(e) => { e.stopPropagation(); onEdit(machine); }}
                    title="Edit Machine"
                >
                    <Edit size={14} />
                </button>
                <button 
                    className="icon-btn delete-btn" 
                    onClick={(e) => { e.stopPropagation(); onDelete(machine.id); }}
                    title="Delete Machine"
                >
                    <Trash2 size={14} />
                </button>
            </div>
        </div>
    );
};

export default MachineNode;
