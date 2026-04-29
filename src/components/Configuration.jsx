import React, { useState, useRef, useEffect } from 'react';
import MachineNode from './MachineNode';
import MachineModal from './MachineModal';
import MachineChecklist from './MachineChecklist';
import { Plus } from 'lucide-react';
import './Configuration.css';

const Configuration = () => {
    const defaultMachines = [
        { id: '1', name: 'CNC Router Alpha', status: 'running', position: { x: 50, y: 50 } },
        { id: '2', name: 'Assembly Line A', status: 'idle', position: { x: 300, y: 150 } },
        { id: '3', name: 'Packaging Unit', status: 'stopped', position: { x: 550, y: 80 } },
    ];

    const [machines, setMachines] = useState(() => {
        const saved = localStorage.getItem('dashboard_machines');
        return saved ? JSON.parse(saved) : defaultMachines;
    });

    const [draggingId, setDraggingId] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const canvasRef = useRef(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMachine, setEditingMachine] = useState(null);

    // Checklist state
    const [isChecklistOpen, setIsChecklistOpen] = useState(false);
    const [startingMachine, setStartingMachine] = useState(null);

    // Save to local storage when machines change
    useEffect(() => {
        localStorage.setItem('dashboard_machines', JSON.stringify(machines));
    }, [machines]);

    // Drag and Drop implementation
    const handleMouseDown = (e, id) => {
        if (!canvasRef.current) return;
        const node = e.currentTarget;
        const rect = node.getBoundingClientRect();
        
        // Calculate offset from mouse to the node's top-left
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;
        
        setDraggingId(id);
        setDragOffset({ x: offsetX, y: offsetY });
    };

    const handleMouseMove = (e) => {
        if (!draggingId || !canvasRef.current) return;
        
        // Prevent text selection while dragging
        e.preventDefault();

        const canvasRect = canvasRef.current.getBoundingClientRect();
        
        // Calculate new position relative to canvas
        let newX = e.clientX - canvasRect.left - dragOffset.x;
        let newY = e.clientY - canvasRect.top - dragOffset.y;

        // Constraints: Keep nodes within the canvas
        newX = Math.max(0, Math.min(newX, canvasRect.width - 180)); // 180 is approx node width
        newY = Math.max(0, Math.min(newY, canvasRect.height - 130)); // 130 is approx node height

        setMachines(prev => prev.map(m => 
            m.id === draggingId 
                ? { ...m, position: { x: newX, y: newY } }
                : m
        ));
    };

    const handleMouseUp = () => {
        setDraggingId(null);
    };

    // Global mouse up to catch drops outside the container
    useEffect(() => {
        if (draggingId !== null) {
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => window.removeEventListener('mouseup', handleMouseUp);
    }, [draggingId]);

    // CRUD Operations
    const handleAddMachine = () => {
        setEditingMachine(null);
        setIsModalOpen(true);
    };

    const handleEditMachine = (machine) => {
        setEditingMachine(machine);
        setIsModalOpen(true);
    };

    const handleDeleteMachine = (id) => {
        if (window.confirm('Are you sure you want to delete this machine?')) {
            setMachines(prev => prev.filter(m => m.id !== id));
        }
    };

    const handleStartMachine = (machine) => {
        setStartingMachine(machine);
        setIsChecklistOpen(true);
    };

    const handleChecklistComplete = () => {
        if (startingMachine) {
            setMachines(prev => prev.map(m => 
                m.id === startingMachine.id ? { ...m, status: 'running' } : m
            ));
        }
        setIsChecklistOpen(false);
        setStartingMachine(null);
    };

    const handleChecklistCancel = () => {
        setIsChecklistOpen(false);
        setStartingMachine(null);
    };

    const handleSaveMachine = (machineData) => {
        if (editingMachine) {
            // Edit
            setMachines(prev => prev.map(m => 
                m.id === editingMachine.id ? { ...m, ...machineData } : m
            ));
        } else {
            // Add (place in center approx)
            const newMachine = {
                id: Date.now().toString(),
                ...machineData,
                position: { x: 200, y: 200 }
            };
            setMachines(prev => [...prev, newMachine]);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="configuration-view">
            <div className="config-header">
                <div>
                    <h2>Floor Layout Configuration</h2>
                    <p className="subtitle">Drag and drop machines to configure the factory floor plan.</p>
                </div>
                <button className="btn btn-primary" onClick={handleAddMachine}>
                    <Plus size={18} /> Add Machine
                </button>
            </div>
            
            <div 
                className="canvas-container" 
                ref={canvasRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseUp}
                onMouseUp={handleMouseUp}
            >
                {machines.map(machine => (
                    <MachineNode 
                        key={machine.id} 
                        machine={machine} 
                        onMouseDown={handleMouseDown}
                        onEdit={handleEditMachine}
                        onDelete={handleDeleteMachine}
                        onStart={handleStartMachine}
                    />
                ))}
            </div>

            {isModalOpen && (
                <MachineModal 
                    initialData={editingMachine}
                    onSave={handleSaveMachine}
                    onClose={() => setIsModalOpen(false)}
                />
            )}

            {isChecklistOpen && (
                <div className="modal-overlay" onClick={handleChecklistCancel} style={{ zIndex: 1000 }}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: '0', maxWidth: '600px', backgroundColor: 'transparent', boxShadow: 'none' }}>
                        <MachineChecklist 
                            onComplete={handleChecklistComplete} 
                            onCancel={handleChecklistCancel}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Configuration;
