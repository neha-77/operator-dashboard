import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Notification.css';

const Notification = () => {
  const { notification, clearNotification } = useAuth();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (notification) {
      // Trigger entrance animation
      setTimeout(() => setVisible(true), 10);
      // Auto-dismiss
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(clearNotification, 300);
      }, 3700);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [notification, clearNotification]);

  if (!notification) return null;

  const isError = notification.type === 'error';
  const isSuccess = notification.type === 'success';

  return (
    <div className={`notification-bar ${visible ? 'show' : ''} ${isError ? 'error' : ''} ${isSuccess ? 'success' : ''}`}>
      <div className="notification-inner">
        <span className="notification-icon">
          {isError ? '⚠' : '✓'}
        </span>
        <span className="notification-message">{notification.message}</span>
        <button className="notification-close" onClick={() => { setVisible(false); setTimeout(clearNotification, 300); }}>
          ✕
        </button>
      </div>
      <div className="notification-progress" />
    </div>
  );
};

export default Notification;
