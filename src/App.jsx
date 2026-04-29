import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Configuration from './components/Configuration';
import MachineChecklist from './components/MachineChecklist';
import ManufacturingRouter from './components/ManufacturingRouter';
import Notification from './components/Notification';
import HomeView from './components/HomeView';
import BreakdownDetails from './components/BreakdownDetails';
import RejectRework from './components/RejectRework';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

/* ── Protected route: redirects to /login if not authenticated ── */
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a0a0a 0%, #2d1010 40%, #924444 100%)',
        color: '#fff',
        fontFamily: 'Inter, sans-serif',
        fontSize: '1rem',
        gap: '0.75rem',
      }}>
        <div style={{
          width: 20, height: 20,
          border: '2.5px solid rgba(255,255,255,0.25)',
          borderTopColor: '#fff',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
        }} />
        Loading…
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

/* ── Guest route: redirects to / if already logged in ── */
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

/* ── Main dashboard shell ─────────────────────────────── */
function DashboardShell() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('lastActiveTab') || 'manufacturing';
  });

  useEffect(() => {
    localStorage.setItem('lastActiveTab', activeTab);
  }, [activeTab]);

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'configuration' ? (
        <Configuration />
      ) : activeTab === 'machine_checklist' ? (
        <MachineChecklist />
      ) : activeTab === 'manufacturing' ? (
        <ManufacturingRouter />
      ) : activeTab === 'dashboard' ? (
        <HomeView />
      ) : activeTab === 'breakdown' ? (
        <BreakdownDetails />
      ) : activeTab === 'reject_rework' ? (
        <RejectRework />
      ) : (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1).replace('_', ' ')}</h2>
          <p>This section is under construction.</p>
        </div>
      )}
    </Layout>
  );
}

/* ── App ──────────────────────────────────────────────── */
function App() {
  return (
    <>
      {/* Global spinner keyframe - used by PrivateRoute loading state */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <Notification />
      <Routes>
        {/* Guest-only routes */}
        <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        {/* Protected dashboard */}
        <Route path="/" element={<PrivateRoute><DashboardShell /></PrivateRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
