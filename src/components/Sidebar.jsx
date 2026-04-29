import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ activeTab, setActiveTab }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    return (
        <aside className="sidebar">
            <div className="nav-wrapper">
                <h2>Press Area Supervisor Menu</h2>
                <div className="nav-buttons">
                    <button 
                        className={activeTab === 'dashboard' ? 'active' : ''}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        Home
                    </button>
                    <button 
                        className={activeTab === 'manufacturing' ? 'active' : ''}
                        onClick={() => setActiveTab('manufacturing')}
                    >
                        Manufacturing Router
                    </button>
                    <button 
                        className={activeTab === 'machine_checklist' ? 'active' : ''}
                        onClick={() => setActiveTab('machine_checklist')}
                    >
                        Machine Checklist
                    </button>
                    <button 
                        className={activeTab === 'operator_attendance' ? 'active' : ''}
                        onClick={() => setActiveTab('operator_attendance')}
                    >
                        Operator Attendance
                    </button>
                    <button 
                        className={activeTab === 'reject_rework' ? 'active' : ''}
                        onClick={() => setActiveTab('reject_rework')}
                    >
                        Reject/Rework Catalogue
                    </button>
                    <button 
                        className={activeTab === 'breakdown' ? 'active' : ''}
                        onClick={() => setActiveTab('breakdown')}
                    >
                        Breakdown Details
                    </button>
                    <button onClick={handleLogout}>
                        Log Out
                    </button>
                </div>
            </div>

            <button className="emergency" onClick={() => alert('Emergency Call Triggered!')}>
                <span className="emergency-icon">🚨</span>
                Call Emergency
            </button>
        </aside>
    );
};

export default Sidebar;
