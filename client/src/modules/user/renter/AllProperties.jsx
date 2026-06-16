import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../common/Toast';
import AllPropertiesCards from '../AllPropertiesCards';

const AllProperties = ({ onOpenChat, appliedFilters }) => {
  const { user, token } = useAuth();
  const { addToast } = useToast();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Search/Filters
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [adType, setAdType] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('All');
  const [minSize, setMinSize] = useState('');
  const [maxSize, setMaxSize] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  // Booking details
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.location = search;
      if (type !== 'All') params.type = type;
      if (adType !== 'All') params.adType = adType;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (bedrooms !== 'All') params.bedrooms = bedrooms;
      if (minSize) params.minSize = minSize;
      if (maxSize) params.maxSize = maxSize;

      const response = await axios.get('http://localhost:8000/api/user/properties', { params });
      setProperties(response.data);
    } catch (error) {
      console.error('Error fetching renter properties:', error);
      addToast('Could not load listings.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [search, type, adType, minPrice, maxPrice, bedrooms, minSize, maxSize]);

  useEffect(() => {
    if (appliedFilters) {
      setSearch(appliedFilters.location || '');
      setType(appliedFilters.type || 'All');
      setAdType(appliedFilters.adType || 'All');
      setMinPrice(appliedFilters.minPrice || '');
      setMaxPrice(appliedFilters.maxPrice || '');
      setBedrooms(appliedFilters.bedrooms || 'All');
      setMinSize(appliedFilters.minSize || '');
      setMaxSize(appliedFilters.maxSize || '');
    }
  }, [appliedFilters]);

  const handleOpenInfo = (property) => {
    setSelectedProperty(property);
    setStartDate('');
    setEndDate('');
  };

  const handleBookListing = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      addToast('Please select check-in and check-out dates.', 'warning');
      return;
    }

    try {
      setBookingLoading(true);
      const response = await axios.post(
        'http://localhost:8000/api/user/bookings',
        {
          PropertyID: selectedProperty.PropertyID,
          StartDate: startDate,
          EndDate: endDate
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      addToast(response.data.message, 'success');
      setSelectedProperty(null);
      fetchProperties();
    } catch (error) {
      console.error('Renter booking request error:', error);
      addToast(error.response?.data?.message || 'Failed to submit booking.', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSaveSearch = async () => {
    if (!token) {
      addToast('You must be logged in to save search criteria.', 'warning');
      return;
    }
    const name = prompt('Enter a custom name for this saved search:', `Search: ${search || 'Anywhere'} (${type})`);
    if (!name) return;

    try {
      setSaveLoading(true);
      const response = await axios.post(
        'http://localhost:8000/api/user/saved-searches',
        {
          Name: name,
          Filters: {
            location: search,
            type,
            minPrice,
            maxPrice,
            bedrooms,
            minSize,
            maxSize
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      addToast(response.data.message, 'success');
    } catch (err) {
      console.error('Error saving search criteria:', err);
      addToast('Failed to save search criteria.', 'error');
    } finally {
      setSaveLoading(false);
    }
  };

  const calculateTotalRent = () => {
    if (!startDate || !endDate || !selectedProperty) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = end.getTime() - start.getTime();
    if (diff <= 0) return 0;
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    const rate = selectedProperty.Amount !== undefined ? selectedProperty.Amount : (selectedProperty.RentAmount || 0);
    return Math.round((rate / 30) * days);
  };

  return (
    <div>
      {/* Search Header */}
      <div style={{ marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Explore Rental Collections</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Browse approved premier properties listed directly by verified landlords.</p>
        </div>
      </div>

      {/* Renter Filter Strip */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end', background: 'rgba(15,23,42,0.3)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, minWidth: '180px' }}>
          <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600' }}>Search by Address</label>
          <input 
            type="text" 
            placeholder="Address"
            className="premium-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '150px' }}>
          <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600' }}>All Property Types</label>
          <select 
            className="premium-input premium-select"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="All">All Property Types</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: '120px' }}>
          <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600' }}>All Ad Types</label>
          <select 
            className="premium-input premium-select"
            value={adType}
            onChange={(e) => setAdType(e.target.value)}
          >
            <option value="All">All Ad Types</option>
            <option value="Rent">Rent</option>
            <option value="Sale">Sale</option>
          </select>
        </div>

        <button 
          onClick={() => {
            setSearch('');
            setType('All');
            setAdType('All');
            setMinPrice('');
            setMaxPrice('');
            setBedrooms('All');
            setMinSize('');
            setMaxSize('');
          }} 
          className="premium-btn premium-btn-secondary" 
          style={{ padding: '12px 20px', height: '47px' }}
        >
          Reset
        </button>
      </div>

      {/* Grid listing */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading premium catalog...
        </div>
      ) : properties.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No properties found matching criteria.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
          {properties.map(p => (
            <AllPropertiesCards 
              key={p.PropertyID} 
              property={p} 
              onGetInfo={() => handleOpenInfo(p)} 
            />
          ))}
        </div>
      )}

      {/* Modal detail */}
      {selectedProperty && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(9, 13, 22, 0.9)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '740px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '28px',
            position: 'relative'
          }}>
            {/* Close */}
            <button 
              onClick={() => setSelectedProperty(null)}
              style={{
                position: 'absolute',
                top: '20px', right: '20px',
                background: 'rgba(255,255,255,0.05)',
                border: 'none',
                borderRadius: '50%',
                width: '36px', height: '36px',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </button>

            {/* Modal Body */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <img 
                src={selectedProperty.Images?.[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80'} 
                alt={selectedProperty.Title}
                style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{selectedProperty.Title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>📍 {selectedProperty.Location}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <h3 style={{ color: 'var(--primary)', fontWeight: '800' }}>
                    ₹ {selectedProperty.Amount !== undefined ? selectedProperty.Amount : selectedProperty.RentAmount}
                    {selectedProperty.AdType === 'Sale' ? '' : '/mo'}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{selectedProperty.Status}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                
                {/* Details */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                    <span>🛏️ {selectedProperty.Bedrooms || 1} Bedrooms</span>
                    <span>📐 {selectedProperty.Size || 500} sq ft</span>
                  </div>

                  <div>
                    <h5 style={{ color: '#fff', marginBottom: '4px' }}>Description</h5>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: '1.5' }}>{selectedProperty.Description}</p>
                  </div>
                  
                  <div>
                    <h5 style={{ color: '#fff', marginBottom: '4px' }}>Amenities</h5>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {selectedProperty.Amenities.map(a => (
                        <span key={a} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-main)' }}>
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedProperty.OwnerID && (
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: '600' }}>LANDLORD CONTACT</span>
                        <h6 style={{ fontSize: '0.9rem', color: '#fff', margin: '2px 0' }}>{selectedProperty.OwnerID.Name}</h6>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📞 {selectedProperty.OwnerID.Phone} | ✉ {selectedProperty.OwnerID.Email}</p>
                      </div>
                      
                      {onOpenChat && (
                        <button 
                          onClick={() => {
                            onOpenChat(selectedProperty.OwnerID.UserID, selectedProperty);
                            setSelectedProperty(null);
                          }}
                          className="premium-btn" 
                          style={{ padding: '8px 14px', fontSize: '0.8rem', alignSelf: 'flex-start', display: 'inline-flex', gap: '6px' }}
                        >
                          💬 Chat with Owner
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Reservation */}
                <div className="glass-card" style={{ padding: '20px', background: 'rgba(15,23,42,0.4)', alignSelf: 'start' }}>
                  <h4 style={{ fontSize: '1.05rem', marginBottom: '14px', textAlign: 'center' }}>Request Reservation</h4>
                  
                  {selectedProperty.Status === 'Available' ? (
                    <form onSubmit={handleBookListing} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Start Date</label>
                        <input 
                          type="date" 
                          className="premium-input" 
                          required
                          min={new Date().toISOString().split('T')[0]}
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>End Date</label>
                        <input 
                          type="date" 
                          className="premium-input" 
                          required
                          min={startDate || new Date().toISOString().split('T')[0]}
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                        />
                      </div>

                      {startDate && endDate && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(99,102,241,0.08)', padding: '8px', borderRadius: '4px' }}>
                          <span>Total rent:</span>
                          <strong style={{ color: 'var(--primary)' }}>₹ {calculateTotalRent()}</strong>
                        </div>
                      )}

                      <button type="submit" className="premium-btn" disabled={bookingLoading} style={{ width: '100%', marginTop: '6px' }}>
                        {bookingLoading ? 'Reserving...' : 'Submit Booking'}
                      </button>
                    </form>
                  ) : (
                    <div style={{ textAlign: 'center', color: 'var(--color-danger)', fontSize: '0.9rem', padding: '16px 0' }}>
                      🚫 This property has already been booked.
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AllProperties;
