import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../common/Toast';

const AddProperty = ({ propertyToEdit, onSaveSuccess, onCancel }) => {
  const { token, user } = useAuth();
  const { addToast } = useToast();

  const [propertyType, setPropertyType] = useState('Residential');
  const [adType, setAdType] = useState('Rent');
  const [address, setAddress] = useState('');
  const [ownerContact, setOwnerContact] = useState('');
  const [amount, setAmount] = useState('0');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (propertyToEdit) {
      setPropertyType(propertyToEdit.PropertyType || 'Residential');
      setAdType(propertyToEdit.AdType || 'Rent');
      setAddress(propertyToEdit.Address || propertyToEdit.Location || '');
      setOwnerContact(propertyToEdit.OwnerContact || propertyToEdit.OwnerID?.Phone || '');
      setAmount(propertyToEdit.Amount !== undefined ? String(propertyToEdit.Amount) : String(propertyToEdit.RentAmount || '0'));
      setAdditionalDetails(propertyToEdit.AdditionalDetails || propertyToEdit.Description || '');
      setImageUrl(propertyToEdit.Images?.[0] || '');
    } else if (user) {
      setOwnerContact(user.Phone || '');
    }
  }, [propertyToEdit, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address || !amount) {
      addToast('Please enter all required fields.', 'warning');
      return;
    }

    const finalImage = imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

    const payload = {
      PropertyType: propertyType,
      AdType: adType,
      Address: address,
      OwnerContact: ownerContact,
      Amount: Number(amount),
      AdditionalDetails: additionalDetails,
      Images: [finalImage],
      // Legacy fallbacks for compatibility
      Title: address,
      Description: additionalDetails || 'No details provided.',
      Location: address,
      RentAmount: Number(amount),
      FurnishingStatus: 'Unfurnished',
      Bedrooms: 2,
      Size: 1000,
      Amenities: []
    };

    try {
      setLoading(true);
      if (propertyToEdit) {
        await axios.put(
          `http://localhost:8000/api/owner/properties/${propertyToEdit.PropertyID}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        addToast('Property listing updated successfully.', 'success');
      } else {
        await axios.post(
          'http://localhost:8000/api/owner/properties',
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        addToast('Property listing added successfully.', 'success');
      }
      onSaveSuccess();
    } catch (error) {
      console.error('Save property error:', error);
      addToast(error.response?.data?.message || 'Failed to save property.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    // Mock local file selection by picking a premium Unsplash image
    const premiumImages = [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'
    ];
    const randomImg = premiumImages[Math.floor(Math.random() * premiumImages.length)];
    setImageUrl(randomImg);
    addToast('Mock image chosen successfully.', 'info');
  };

  return (
    <div className="glass-card" style={{ padding: '32px', background: 'rgba(15, 23, 42, 0.4)', border: '1px solid rgba(255,255,255,0.05)' }}>
      <h3 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--primary)', marginBottom: '24px', textAlign: 'center' }}>
        Add New Property
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Row 1: Property Type, Ad Type, Full Address */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Property Type</label>
            <select 
              className="premium-input premium-select"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Property Ad Type</label>
            <select 
              className="premium-input premium-select"
              value={adType}
              onChange={(e) => setAdType(e.target.value)}
            >
              <option value="Rent">Rent</option>
              <option value="Sale">Sale</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Property Full Address</label>
            <input 
              type="text" 
              placeholder="Address"
              className="premium-input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

        </div>

        {/* Row 2: Property Images, Owner Contact, Property Amount */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Property Images</label>
            <input 
              type="file" 
              onChange={handleFileChange}
              className="premium-input"
              style={{ padding: '8px 12px', fontSize: '0.82rem' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Owner Contact No.</label>
            <input 
              type="text" 
              placeholder="Contact number"
              className="premium-input"
              value={ownerContact}
              onChange={(e) => setOwnerContact(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Property Amount</label>
            <input 
              type="number" 
              placeholder="0"
              className="premium-input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

        </div>

        {/* Row 3: Additional Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Additional Details for the Property</label>
          <textarea 
            placeholder="Add any details here..."
            className="premium-input"
            rows="5"
            style={{ resize: 'vertical' }}
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
          />
        </div>

        {/* Submit Form button */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
          {onCancel && (
            <button 
              type="button" 
              onClick={onCancel} 
              className="premium-btn premium-btn-secondary" 
              style={{ padding: '10px 20px', fontSize: '0.88rem' }}
            >
              Cancel
            </button>
          )}
          
          <button 
            type="submit" 
            className="premium-btn" 
            disabled={loading}
            style={{ padding: '10px 24px', fontSize: '0.88rem' }}
          >
            {loading ? 'Submitting...' : 'Submit Form'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AddProperty;
