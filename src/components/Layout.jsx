import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';

const Layout = ({ children, activeTab, setActiveTab }) => {
    return (
        <div className="main-layout">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="main-content">
                {children}
            </div>
        </div>
    );
};

export default Layout;
