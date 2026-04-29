import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import './MachineModal.css';

const MachineModal = ({ initialData, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        name: '',
        status: 'idle',
        image: null,
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name,
                status: initialData.status,
                image: initialData.image || null,
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, image: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{initialData ? 'Edit Machine' : 'Add New Machine'}</h3>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="name">Machine Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g. CNC Router Alpha"
                            required
                            autoFocus
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="status">Initial Status</label>
                        <select 
                            id="status" 
                            name="status" 
                            value={formData.status} 
                            onChange={handleChange}
                        >
                            <option value="running">Running</option>
                            <option value="idle">Idle</option>
                            <option value="stopped">Stopped</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="image">Machine Image</label>
                        <input
                            type="file"
                            id="image"
                            name="image"
                            accept="image/*"
                            onChange={handleImageUpload}
                        />
                        {formData.image && (
                            <div className="image-preview" style={{ marginTop: '10px' }}>
                                <img src={formData.image} alt="Machine Preview" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '4px' }} />
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn btn-outline" onClick={onClose}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            {initialData ? 'Save Changes' : 'Add Machine'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MachineModal;
