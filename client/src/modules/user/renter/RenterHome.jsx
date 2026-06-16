import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../common/Toast';
import AllProperties from './AllProperties';

const RenterHome = () => {
  const { user, token } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('search'); // search, bookings
  const [bookings, setBookings] = useState([]);
  const [appliedFilters, setAppliedFilters] = useState(null);
  const [loading, setLoading] = useState(true);

  // Parse URL search parameters on load (e.g. from Home page Chat redirect)
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const ownerId = searchParams.get('chatOwnerId');
    const propertyId = searchParams.get('chatPropertyId');
    
    if (ownerId && propertyId) {
      setDefaultChat({
        ownerId,
        property: { PropertyID: propertyId, Title: 'Selected Property Listing' }
      });
      setActiveTab('messages');
      // Clean query params
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [location]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/user/bookings/my-bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching renter bookings:', error);
      addToast('Failed to load your bookings list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedSearches = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/user/saved-searches', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedSearches(response.data);
    } catch (err) {
      console.error('Error fetching saved searches:', err);
      addToast('Failed to load saved searches.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    } else if (activeTab === 'saved-searches') {
      fetchSavedSearches();
    }
  }, [activeTab]);

  const handleDeleteSavedSearch = async (searchId) => {
    try {
      await axios.delete(`http://localhost:8000/api/user/saved-searches/${searchId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast('Saved search deleted.', 'success');
      fetchSavedSearches();
    } catch (err) {
      console.error('Error deleting saved search:', err);
      addToast('Failed to delete saved search.', 'error');
    }
  };

  const handleApplySavedSearch = (filters) => {
    setAppliedFilters(filters);
    setActiveTab('search');
    addToast('Filters applied successfully.', 'success');
  };

  // Invoice calculations helper
  const calculateDays = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = e.getTime() - s.getTime();
    return diff > 0 ? Math.ceil(diff / (1000 * 3600 * 24)) : 0;
  };

  const activeLeases = bookings.filter(b => b.Status === 'Confirmed').length;
  const pendingRequests = bookings.filter(b => b.Status === 'Pending').length;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      
      {/* Renter Header Banner */}
      <div className="glass-card" style={{ 
        padding: '32px', 
        marginBottom: '32px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(15, 23, 42, 0.4) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.25)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Renter workspace
          </span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>
            Welcome back, <span className="hero-gradient">{user.Name}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginTop: '4px' }}>
            📍 {user.CurrentLocation || 'No location configured'} | 📞 {user.Phone}
          </p>
        </div>

        {/* Quick metrics */}
        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', padding: '12px 20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <span style={{ display: 'block', fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-success)' }}>{activeLeases}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Leases</span>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.03)', padding: '12px 20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <span style={{ display: 'block', fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-pending)' }}>{pendingRequests}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending Reviews</span>
          </div>
        </div>
      </div>

      {/* Tabs Controller */}
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '32px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        {[
          { key: 'search', label: 'All Properties' },
          { key: 'bookings', label: 'Booking History' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
            }}
            style={{
              background: activeTab === tab.key ? 'var(--primary-gradient)' : 'none',
              color: activeTab === tab.key ? '#fff' : 'var(--text-muted)',
              border: activeTab === tab.key ? 'none' : '1px solid var(--border-color)',
              padding: '10px 20px',
              borderRadius: 'var(--radius-sm)',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Render Active Tab Content */}
      {activeTab === 'search' && (
        <AllProperties 
          appliedFilters={appliedFilters}
        />
      )}

      {activeTab === 'bookings' && (
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '20px' }}>Booking History</h2>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              Loading bookings list...
            </div>
          ) : bookings.length === 0 ? (
            <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>No properties booked yet.</p>
              <button 
                onClick={() => setActiveTab('search')}
                className="premium-btn"
                style={{ padding: '8px 18px', fontSize: '0.85rem', marginTop: '12px' }}
              >
                Search catalog now
              </button>
            </div>
          ) : (
            <div className="glass-card" style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', padding: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                    <th style={{ padding: '12px 16px' }}>Booking ID</th>
                    <th style={{ padding: '12px 16px' }}>Property ID</th>
                    <th style={{ padding: '12px 16px' }}>Tenant Name</th>
                    <th style={{ padding: '12px 16px' }}>Phone</th>
                    <th style={{ padding: '12px 16px' }}>Booking Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => {
                    const prop = b.PropertyID || {};
                    const isBooked = b.Status === 'Confirmed';

                    return (
                      <tr key={b.BookingID} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                        
                        {/* Booking ID */}
                        <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                          {b.BookingID}
                        </td>

                        {/* Property ID */}
                        <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                          {prop.PropertyID || b.PropertyID || 'Deleted'}
                        </td>

                        {/* Tenant Name */}
                        <td style={{ padding: '16px', color: 'var(--text-main)', fontWeight: '600' }}>
                          {user?.Name || 'Tenant'}
                        </td>

                        {/* Tenant Phone */}
                        <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                          {user?.Phone || 'N/A'}
                        </td>

                        {/* Booking Status Badge */}
                        <td style={{ padding: '16px' }}>
                          <span className={`status-badge ${isBooked ? 'confirmed' : 'pending'}`} style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                            {isBooked ? 'booked' : 'pending'}
                          </span>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default RenterHome;
