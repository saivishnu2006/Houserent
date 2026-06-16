import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../common/Toast';
import AllProperties from './AllProperties';
import AllBookings from './AllBookings';
import AddProperty from './AddProperty';

const OwnerHome = () => {
  const { user, token, updateProfileApproval } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('addProperty'); // 'addProperty', 'allProperties', 'allBookings'

  // Sync approval state from server on dashboard mount to react to Admin approvals instantly
  const syncApprovalState = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/user/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data) {
        updateProfileApproval(response.data.IsApproved);
      }
    } catch (error) {
      console.error('Error syncing profile:', error);
    }
  };

  useEffect(() => {
    syncApprovalState();
  }, [token, activeTab]);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      
      {/* Tabs navigation */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '32px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <button
          onClick={() => setActiveTab('addProperty')}
          style={{
            background: activeTab === 'addProperty' ? 'var(--primary-gradient)' : 'none',
            color: activeTab === 'addProperty' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'addProperty' ? 'none' : '1px solid var(--border-color)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '0.9rem',
            transition: 'all 0.2s ease'
          }}
        >
          Add Property
        </button>

        <button
          onClick={() => setActiveTab('allProperties')}
          style={{
            background: activeTab === 'allProperties' ? 'var(--primary-gradient)' : 'none',
            color: activeTab === 'allProperties' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'allProperties' ? 'none' : '1px solid var(--border-color)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '0.9rem',
            transition: 'all 0.2s ease'
          }}
        >
          All Properties
        </button>

        <button
          onClick={() => setActiveTab('allBookings')}
          style={{
            background: activeTab === 'allBookings' ? 'var(--primary-gradient)' : 'none',
            color: activeTab === 'allBookings' ? '#fff' : 'var(--text-muted)',
            border: activeTab === 'allBookings' ? 'none' : '1px solid var(--border-color)',
            padding: '10px 20px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '0.9rem',
            transition: 'all 0.2s ease'
          }}
        >
          All Bookings
        </button>
      </div>

      {/* Render selected workspace */}
      {activeTab === 'addProperty' ? (
        <AddProperty onSaveSuccess={() => setActiveTab('allProperties')} />
      ) : activeTab === 'allProperties' ? (
        <AllProperties />
      ) : activeTab === 'allBookings' ? (
        <AllBookings />
      ) : null}

      {/* Animation helpers */}
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(245, 158, 11, 0); }
          100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
        }
      `}</style>
    </div>
  );
};

export default OwnerHome;
