import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../common/Toast';

const AllBookings = () => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/owner/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching landlord bookings:', error);
      addToast('Could not load booking requests.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const handleUpdateStatus = async (bookingId, nextStatus) => {
    // nextStatus: 'Confirmed' (Accept) or 'Cancelled' (Decline)
    const actionWord = nextStatus === 'Confirmed' ? 'accept' : 'decline';
    if (!window.confirm(`Are you sure you want to ${actionWord} this booking request?`)) return;

    try {
      const response = await axios.patch(
        `http://localhost:8000/api/owner/bookings/${bookingId}/status`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      addToast(response.data.message, 'success');
      fetchBookings();
    } catch (error) {
      console.error('Update booking status error:', error);
      addToast(error.response?.data?.message || 'Failed to update booking status.', 'error');
    }
  };

  const calculateDays = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = e.getTime() - s.getTime();
    return diff > 0 ? Math.ceil(diff / (1000 * 3600 * 24)) : 0;
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>Renter Booking Applications</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
        Review, accept, or decline booking applications submitted by renters on your properties.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading booking applications...
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No booking requests found on your properties.
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Booking ID</th>
                <th style={{ padding: '12px 16px' }}>Property ID</th>
                <th style={{ padding: '12px 16px' }}>Tenant Name</th>
                <th style={{ padding: '12px 16px' }}>Tenant Phone</th>
                <th style={{ padding: '12px 16px' }}>Booking Status</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => {
                const prop = b.PropertyID || {};
                const tenant = b.TenantID || {};
                
                // Normalise status
                const isBooked = b.Status === 'Confirmed';

                return (
                  <tr key={b.BookingID} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                    
                    {/* Booking ID */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {b.BookingID}
                    </td>

                    {/* Property ID */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {prop.PropertyID || 'Deleted Property'}
                    </td>

                    {/* Tenant Name */}
                    <td style={{ padding: '16px', color: 'var(--text-main)', fontWeight: '600' }}>
                      {tenant.Name || 'Tenant'}
                    </td>

                    {/* Tenant Phone */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                      {tenant.Phone || 'N/A'}
                    </td>

                    {/* Booking Status Badge */}
                    <td style={{ padding: '16px' }}>
                      <span className={`status-badge ${isBooked ? 'confirmed' : 'pending'}`} style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                        {isBooked ? 'booked' : 'pending'}
                      </span>
                    </td>

                    {/* Toggle action button */}
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      {isBooked ? (
                        <button 
                          onClick={() => handleUpdateStatus(b.BookingID, 'Cancelled')}
                          className="premium-btn"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', boxShadow: 'none' }}
                        >
                          Mark Pending
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleUpdateStatus(b.BookingID, 'Confirmed')}
                          className="premium-btn"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: 'none' }}
                        >
                          Mark Booked
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};

export default AllBookings;
