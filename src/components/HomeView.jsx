import React from 'react';
import './HomeView.css';

const HomeView = () => {
    return (
        <div className="home-wrapper">
            {/* LEFT: Text content */}
            <div className="home-left">
                <h1 className="home-title">Aequs Cookware Pvt. Ltd</h1>
                <p className="home-description">
                    Aequs is leveraging its integrated design to product realization capabilities to set up global sourcing hub for consumer durable goods companies.
                </p>
            </div>

            {/* RIGHT: Glassmorphism overlay + logo card */}
            <div className="home-right">
                <div className="logo-card">
                    <img src="/aequs-logo.png" alt="AEQUS ecosystems of efficiency" />
                </div>
            </div>
        </div>
    );
};

export default HomeView;
