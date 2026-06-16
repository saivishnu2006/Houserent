import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import AllUsers from './AllUsers';
import AllProperty from './AllProperty';
import AllBookings from './AllBookings';

const AdminHome = () => {
  const { token, user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'properties', 'bookings'

  useEffect(() => {
  }, [token, activeTab]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      
      {/* Admin Header Banner */}
      <div className="glass-card" style={{ 
        padding: '32px', 
        marginBottom: '32px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(15, 23, 42, 0.4) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.2)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            System Administrator Control Room
          </span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>
            Nivaas <span className="hero-gradient">Operations Console</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: '4px' }}>
            Active Admin Session: <strong>{user.Name}</strong> | Secure authorization level verified.
          </p>
        </div>

        <div>
          <span className="status-badge confirmed" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
            🛡 SECURE SYSTEM STATE
          </span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            background: activeTab === 'users' ? 'var(--primary-gradient)' : 'none',
            color: activeTab === 'users' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'users' ? 'none' : '1px solid var(--border-color)',
            padding: '10px 24px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '0.92rem',
            transition: 'all 0.2s ease'
          }}
        >
          All Users
        </button>

        <button
          onClick={() => setActiveTab('properties')}
          style={{
            background: activeTab === 'properties' ? 'var(--primary-gradient)' : 'none',
            color: activeTab === 'properties' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'properties' ? 'none' : '1px solid var(--border-color)',
            padding: '10px 24px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '0.92rem',
            transition: 'all 0.2s ease'
          }}
        >
          All Properties
        </button>

        <button
          onClick={() => setActiveTab('bookings')}
          style={{
            background: activeTab === 'bookings' ? 'var(--primary-gradient)' : 'none',
            color: activeTab === 'bookings' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'bookings' ? 'none' : '1px solid var(--border-color)',
            padding: '10px 24px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '0.92rem',
            transition: 'all 0.2s ease'
          }}
        >
          All Bookings
        </button>
      </div>

      {/* Dashboard workspaces */}
      {activeTab === 'users' ? (
        <AllUsers />
      ) : activeTab === 'properties' ? (
        <AllProperty />
      ) : activeTab === 'bookings' ? (
        <AllBookings />
      ) : null}

    </div>
  );
};

export default AdminHome;
