import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';

const AllBookings = () => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/admin/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching admin bookings:', error);
      addToast('Could not fetch global bookings list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const calculateDays = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = e.getTime() - s.getTime();
    return diff > 0 ? Math.ceil(diff / (1000 * 3600 * 24)) : 0;
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>Global Rental Contracts</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
        Monitor all active, pending, or cancelled leasing transactions occurring on the platform.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading bookings registry...
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-card" style={{ padding: '45px', textAlign: 'center' }}>
          No booking transactions recorded in the system database.
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Booking ID</th>
                <th style={{ padding: '12px 16px' }}>Owner ID</th>
                <th style={{ padding: '12px 16px' }}>Property ID</th>
                <th style={{ padding: '12px 16px' }}>Tenant ID</th>
                <th style={{ padding: '12px 16px' }}>Tenant Name</th>
                <th style={{ padding: '12px 16px' }}>Tenant Phone</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Booking Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => {
                const prop = b.PropertyID || {};
                const tenant = b.TenantID || {};
                const isBooked = b.Status === 'Confirmed';

                return (
                  <tr key={b.BookingID} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                    
                    {/* Booking ID */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {b.BookingID}
                    </td>

                    {/* Owner ID */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {prop.OwnerID?.UserID || prop.OwnerID || 'N/A'}
                    </td>

                    {/* Property ID */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {prop.PropertyID || 'Deleted'}
                    </td>

                    {/* Tenant ID */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                      {tenant.UserID || 'N/A'}
                    </td>

                    {/* Tenant Name */}
                    <td style={{ padding: '16px', color: 'var(--text-main)', fontWeight: '600' }}>
                      {tenant.Name || 'Tenant'}
                    </td>

                    {/* Tenant Phone */}
                    <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                      {tenant.Phone || 'N/A'}
                    </td>

                    {/* Booking Status badge */}
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <span className={`status-badge ${isBooked ? 'confirmed' : 'pending'}`} style={{ fontSize: '0.72rem', padding: '4px 10px' }}>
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
  );
};

export default AllBookings;
