import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getIcon = (type) => {
    switch (type) {
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return '✓';
    }
  };

  const getBorderColor = (type) => {
    switch (type) {
      case 'error': return 'rgba(239, 68, 68, 0.4)';
      case 'warning': return 'rgba(245, 158, 11, 0.4)';
      case 'info': return 'rgba(59, 130, 246, 0.4)';
      default: return 'rgba(16, 185, 129, 0.4)';
    }
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="toast-container">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className="custom-toast" 
            style={{ 
              borderLeft: `4px solid ${t.type === 'error' ? '#ef4444' : t.type === 'warning' ? '#f59e0b' : t.type === 'info' ? '#3b82f6' : '#10b981'}`,
              borderColor: getBorderColor(t.type)
            }}
          >
            <span style={{ 
              fontWeight: 'bold', 
              color: t.type === 'error' ? '#ef4444' : t.type === 'warning' ? '#f59e0b' : t.type === 'info' ? '#3b82f6' : '#10b981',
              fontSize: '1.1rem'
            }}>
              {getIcon(t.type)}
            </span>
            <div style={{ flex: 1, fontSize: '0.9rem', color: '#f8fafc' }}>{t.message}</div>
            <button 
              onClick={() => removeToast(t.id)} 
              style={{ 
                background: 'none', 
                border: 'none', 
                color: '#94a3b8', 
                cursor: 'pointer',
                fontSize: '1rem',
                padding: '0 4px'
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
