import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../common/Toast';
import AddProperty from './AddProperty';

const AllProperties = () => {
  const { token } = useAuth();
  const { addToast } = useToast();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewState, setViewState] = useState('list'); // 'list', 'add', 'edit'
  const [activeEditProperty, setActiveEditProperty] = useState(null);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/owner/properties', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching owner properties:', error);
      addToast('Failed to load your listed properties.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this property listing?')) return;
    
    try {
      await axios.delete(`http://localhost:8000/api/owner/properties/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast('Property listing deleted successfully.', 'success');
      fetchProperties();
    } catch (error) {
      console.error('Delete property error:', error);
      addToast('Failed to delete property listing.', 'error');
    }
  };

  const handleToggleStatus = async (property) => {
    const nextStatus = property.Status === 'Available' ? 'Booked' : 'Available';
    try {
      await axios.put(
        `http://localhost:8000/api/owner/properties/${property.PropertyID}`,
        { Status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      addToast(`Status updated to ${nextStatus}.`, 'success');
      fetchProperties();
    } catch (error) {
      console.error('Toggle status error:', error);
      addToast('Failed to update property status.', 'error');
    }
  };

  const handleEditClick = (property) => {
    setActiveEditProperty(property);
    setViewState('edit');
  };

  const handleAddClick = () => {
    setActiveEditProperty(null);
    setViewState('add');
  };

  const handleSaveSuccess = () => {
    setViewState('list');
    fetchProperties();
  };

  if (viewState === 'add' || viewState === 'edit') {
    return (
      <AddProperty 
        propertyToEdit={activeEditProperty}
        onSaveSuccess={handleSaveSuccess}
        onCancel={() => setViewState('list')}
      />
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Listed Properties</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Manage all your property listings, ad types, and track availability statuses.</p>
        </div>
        <button onClick={handleAddClick} className="premium-btn" style={{ padding: '8px 18px', fontSize: '0.88rem' }}>
          ➕ Add Property
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading listed properties...
        </div>
      ) : properties.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1.05rem', marginBottom: '12px' }}>You haven't listed any property yet.</p>
          <button onClick={handleAddClick} className="premium-btn" style={{ fontSize: '0.85rem' }}>
            List Your First Property
          </button>
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Property ID</th>
                <th style={{ padding: '12px 16px' }}>Property Type</th>
                <th style={{ padding: '12px 16px' }}>Ad Type</th>
                <th style={{ padding: '12px 16px' }}>Address</th>
                <th style={{ padding: '12px 16px' }}>Owner Contact</th>
                <th style={{ padding: '12px 16px' }}>Amount</th>
                <th style={{ padding: '12px 16px' }}>Availability</th>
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

                  {/* Property Type */}
                  <td style={{ padding: '16px', color: 'var(--text-main)' }}>
                    {p.PropertyType || 'Residential'}
                  </td>

                  {/* Ad Type */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                    {p.AdType || 'Rent'}
                  </td>

                  {/* Address */}
                  <td style={{ padding: '16px', color: 'var(--text-main)', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={p.Address || p.Location}>
                    {p.Address || p.Location}
                  </td>

                  {/* Contact */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                    {p.OwnerContact || 'N/A'}
                  </td>

                  {/* Amount in Rupees */}
                  <td style={{ padding: '16px', color: 'var(--primary)', fontWeight: '700' }}>
                    ₹ {p.Amount !== undefined ? p.Amount : p.RentAmount}
                  </td>

                  {/* Availability badge */}
                  <td style={{ padding: '16px' }}>
                    <button 
                      onClick={() => handleToggleStatus(p)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer'
                      }}
                    >
                      <span className={`status-badge ${p.Status === 'Available' ? 'confirmed' : 'cancelled'}`} style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                        {p.Status === 'Available' ? 'Available' : 'Unavailable'}
                      </span>
                    </button>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button 
                        onClick={() => handleEditClick(p)} 
                        className="premium-btn" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'var(--primary-gradient)', boxShadow: 'none' }}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(p.PropertyID)} 
                        className="premium-btn" 
                        style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', boxShadow: 'none' }}
                      >
                        Delete
                      </button>
                    </div>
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

export default AllProperties;
