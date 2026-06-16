import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';

const AllProperty = () => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/admin/properties', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching admin properties:', error);
      addToast('Could not load global properties list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [token]);

  const handleDeleteProperty = async (propertyId, title) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete the listing "${title}"?`)) return;

    try {
      await axios.delete(`http://localhost:8000/api/admin/properties/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast('Listing removed successfully.', 'success');
      fetchProperties();
    } catch (error) {
      console.error('Admin delete property error:', error);
      addToast('Failed to delete property listing.', 'error');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>Global Property Inventory</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
        Track all residential listings published, verify statuses, and moderate postings.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading property directory...
        </div>
      ) : properties.length === 0 ? (
        <div className="glass-card" style={{ padding: '45px', textAlign: 'center' }}>
          No property listings registered on the platform.
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Property ID</th>
                <th style={{ padding: '12px 16px' }}>Owner ID</th>
                <th style={{ padding: '12px 16px' }}>Property Type</th>
                <th style={{ padding: '12px 16px' }}>Property Ad Type</th>
                <th style={{ padding: '12px 16px' }}>Property Address</th>
                <th style={{ padding: '12px 16px' }}>Owner Contact</th>
                <th style={{ padding: '12px 16px' }}>Property Amount</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {properties.map(p => (
                <tr key={p.PropertyID} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                  
                  {/* Property ID */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                    {p.PropertyID}
                  </td>

                  {/* Owner ID */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                    {p.OwnerID?.UserID || p.OwnerID || 'N/A'}
                  </td>

                  {/* Property Type */}
                  <td style={{ padding: '16px', color: 'var(--text-main)' }}>
                    {p.PropertyType || 'Residential'}
                  </td>

                  {/* Ad Type */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                    {p.AdType || 'Rent'}
                  </td>

                  {/* Property Address */}
                  <td style={{ padding: '16px', color: 'var(--text-main)', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={p.Address || p.Location}>
                    {p.Address || p.Location}
                  </td>

                  {/* Contact */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                    {p.OwnerContact || p.OwnerID?.Phone || 'N/A'}
                  </td>

                  {/* Property Amount in Rupees */}
                  <td style={{ padding: '16px', color: 'var(--primary)', fontWeight: '700' }}>
                    ₹ {p.Amount !== undefined ? p.Amount : p.RentAmount}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button 
                      onClick={() => handleDeleteProperty(p.PropertyID, p.Title || p.Address)}
                      className="premium-btn"
                      style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', boxShadow: 'none' }}
                    >
                      Delete
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AllProperty;
