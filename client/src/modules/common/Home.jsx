import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from './Toast';
import AllPropertiesCards from '../user/AllPropertiesCards';

const Home = () => {
  const { user, token } = useAuth();
  const { addToast } = useToast();
  
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);
  
  // Search & Filter state
  const [locationFilter, setLocationFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('All');
  const [minSize, setMinSize] = useState('');
  const [maxSize, setMaxSize] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  // Booking Form State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const amenitiesList = ['Pool', 'Garage', 'Pet-friendly', 'AC', 'Beach Access', 'Wine Cellar', 'Private Gym', '24/7 Security'];

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const params = {};
      if (locationFilter) params.location = locationFilter;
      if (typeFilter !== 'All') params.type = typeFilter;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (bedrooms !== 'All') params.bedrooms = bedrooms;
      if (minSize) params.minSize = minSize;
      if (maxSize) params.maxSize = maxSize;
      if (selectedAmenities.length > 0) params.amenities = selectedAmenities;

      const response = await axios.get('http://localhost:8000/api/user/properties', { params });
      setProperties(response.data);
    } catch (error) {
      console.error('Error loading listings:', error);
      addToast('Failed to load properties list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [locationFilter, typeFilter, minPrice, maxPrice, selectedAmenities, bedrooms, minSize, maxSize]);

  const handleAmenityChange = (amenity) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity) 
        : [...prev, amenity]
    );
  };

  const handleOpenInfo = (property) => {
    setSelectedProperty(property);
    setStartDate('');
    setEndDate('');
  };

  const handleBookListing = async (e) => {
    e.preventDefault();
    if (!token) {
      addToast('Please login to request a booking.', 'warning');
      return;
    }
    if (user.UserType !== 'Tenant') {
      addToast('Only Renter (Tenant) accounts can submit bookings.', 'error');
      return;
    }
    if (!startDate || !endDate) {
      addToast('Please specify check-in and check-out dates.', 'warning');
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
      console.error('Booking error:', error);
      addToast(error.response?.data?.message || 'Failed to submit booking request.', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleChatRedirect = () => {
    if (!token) {
      addToast('Please login to chat with the owner.', 'warning');
      return;
    }
    if (user.UserType !== 'Tenant') {
      addToast('Only Renter (Tenant) accounts can chat with landlords.', 'warning');
      return;
    }
    // Redirect to dashboard with active chat parameters
    window.location.href = `/dashboard?chatOwnerId=${selectedProperty.OwnerID.UserID}&chatPropertyId=${selectedProperty.PropertyID}`;
  };

  const calculateTotalRent = () => {
    if (!startDate || !endDate || !selectedProperty) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    if (timeDiff <= 0) return 0;
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24));
    const rate = selectedProperty.Amount !== undefined ? selectedProperty.Amount : (selectedProperty.RentAmount || 0);
    const dailyRate = rate / 30;
    return Math.round(dailyRate * days);
  };

  const resetFilters = () => {
    setLocationFilter('');
    setTypeFilter('All');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('All');
    setMinSize('');
    setMaxSize('');
    setSelectedAmenities([]);
    addToast('Filters reset successfully.', 'info');
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      
      {/* Hero Header Section */}
      <header style={{ textAlign: 'center', marginBottom: '48px', marginTop: '16px' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '16px', lineHeight: 1.2 }}>
          Find Your Perfect <span className="hero-gradient">Sanctuary</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Explore curated elite rental homes, connect directly with verified property owners, and complete your bookings stress-free.
        </p>
      </header>

      {/* Advanced Filter Panel */}
      <section className="glass-card" style={{ padding: '28px', marginBottom: '40px' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🔍</span> Advanced Filters
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px' }}>
          
          {/* Location filter */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Location / Keyword</label>
            <input 
              type="text" 
              placeholder="e.g., Beverly Hills, Malibu" 
              className="premium-input"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            />
          </div>

          {/* Property Type */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Property Type</label>
            <select 
              className="premium-input premium-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Studio">Studio</option>
              <option value="Loft">Loft</option>
            </select>
          </div>

          {/* Bedrooms */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Bedrooms</label>
            <select 
              className="premium-input premium-select"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
            >
              <option value="All">All Rooms</option>
              <option value="1">1 Bed</option>
              <option value="2">2 Beds</option>
              <option value="3">3 Beds</option>
              <option value="4">4 Beds</option>
              <option value="5">5 Beds</option>
            </select>
          </div>

          {/* Min Price */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Min Rent (₹/mo)</label>
            <input 
              type="number" 
              placeholder="Min Price" 
              className="premium-input"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          {/* Max Price */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Max Rent (₹/mo)</label>
            <input 
              type="number" 
              placeholder="Max Price" 
              className="premium-input"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          {/* Min Size */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Min Size (sq ft)</label>
            <input 
              type="number" 
              placeholder="Min sqft" 
              className="premium-input"
              value={minSize}
              onChange={(e) => setMinSize(e.target.value)}
            />
          </div>

          {/* Max Size */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>Max Size (sq ft)</label>
            <input 
              type="number" 
              placeholder="Max sqft" 
              className="premium-input"
              value={maxSize}
              onChange={(e) => setMaxSize(e.target.value)}
            />
          </div>
        </div>

        {/* Amenities Selection List */}
        <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '12px' }}>
            Filter by Amenities
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {amenitiesList.map(a => (
              <button 
                key={a}
                type="button"
                onClick={() => handleAmenityChange(a)}
                style={{
                  background: selectedAmenities.includes(a) ? 'var(--primary-gradient)' : 'rgba(30,41,59,0.5)',
                  color: selectedAmenities.includes(a) ? '#fff' : 'var(--text-muted)',
                  border: selectedAmenities.includes(a) ? 'none' : '1px solid var(--border-color)',
                  padding: '6px 14px',
                  borderRadius: '30px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: '500',
                  transition: 'all 0.2s ease'
                }}
              >
                {selectedAmenities.includes(a) ? `✓ ${a}` : a}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button 
            type="button" 
            onClick={resetFilters} 
            className="premium-btn premium-btn-secondary" 
            style={{ padding: '8px 18px', fontSize: '0.82rem' }}
          >
            Reset Filters
          </button>
        </div>
      </section>

      {/* Properties Display Grid */}
      <section>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '24px', display: 'flex', justifyItems: 'center', gap: '10px' }}>
          🏡 Available Residences 
          <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '400', alignSelf: 'center' }}>
            ({properties.length} found)
          </span>
        </h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
            <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid #334155', borderTopColor: 'var(--primary)', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 1s linear infinite' }}></div>
            Loading stunning options...
          </div>
        ) : properties.length === 0 ? (
          <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>No properties matched your filters.</p>
            <p style={{ fontSize: '0.9rem' }}>Try clearing location keywords or lowering price bounds.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
            {properties.map(p => (
              <AllPropertiesCards 
                key={p.PropertyID} 
                property={p} 
                onGetInfo={() => handleOpenInfo(p)} 
              />
            ))}
          </div>
        )}
      </section>

      {/* GET INFO / RESERVATION MODAL */}
      {selectedProperty && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(9, 13, 22, 0.85)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '800px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '32px',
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
                fontSize: '1.2rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              ✕
            </button>

            {/* Modal Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Header Image & Badge */}
              <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', height: '300px' }}>
                <img 
                  src={selectedProperty.Images?.[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80'} 
                  alt={selectedProperty.Title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{
                  position: 'absolute',
                  top: '16px', left: '16px',
                  background: 'var(--primary-gradient)',
                  padding: '6px 14px',
                  borderRadius: '30px',
                  fontWeight: '700',
                  fontSize: '0.82rem',
                  letterSpacing: '0.05em'
                }}>
                  {selectedProperty.PropertyType.toUpperCase()}
                </div>
              </div>

              {/* Title, Rent, Location */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>{selectedProperty.Title}</h2>
                  <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>📍</span> {selectedProperty.Location}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', display: 'block' }}>
                    ₹ {selectedProperty.Amount !== undefined ? selectedProperty.Amount : selectedProperty.RentAmount}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>per month</span>
                </div>
              </div>

              {/* Info columns */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
                
                {/* Left Column: Details & Amenities */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.92rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                    <span>🛏️ {selectedProperty.Bedrooms || 1} Bedrooms</span>
                    <span>📐 {selectedProperty.Size || 500} sq ft</span>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '1.05rem', marginBottom: '8px', color: 'var(--text-main)' }}>Description</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: '1.6' }}>{selectedProperty.Description}</p>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '1.05rem', marginBottom: '8px', color: 'var(--text-main)' }}>Furnishing Status</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>{selectedProperty.FurnishingStatus}</p>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '1.05rem', marginBottom: '12px', color: 'var(--text-main)' }}>Amenities</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {selectedProperty.Amenities.map(a => (
                        <span 
                          key={a}
                          style={{
                            background: 'rgba(255,255,255,0.04)',
                            border: '1px solid var(--border-color)',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            color: 'var(--text-main)'
                          }}
                        >
                          ✧ {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Owner (Landlord) Info card */}
                  {selectedProperty.OwnerID && (
                    <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <img 
                          src={selectedProperty.OwnerID.ProfileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'} 
                          alt="Owner"
                          style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <div>
                          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: '700', letterSpacing: '0.05em' }}>Listed By</span>
                          <h5 style={{ fontSize: '1rem', fontWeight: '600', color: '#fff' }}>{selectedProperty.OwnerID.Name}</h5>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📞 {selectedProperty.OwnerID.Phone} | ✉ {selectedProperty.OwnerID.Email}</p>
                        </div>
                      </div>

                      {token && user.UserType === 'Tenant' && (
                        <button 
                          onClick={handleChatRedirect}
                          className="premium-btn" 
                          style={{ padding: '8px 14px', fontSize: '0.8rem', width: '100%', justifyContent: 'center' }}
                        >
                          💬 Chat with Owner
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Column: Reservation Request Form */}
                <div className="glass-card" style={{ padding: '24px', background: 'rgba(15,23,42,0.4)', alignSelf: 'start', border: '1px solid rgba(99,102,241,0.2)' }}>
                  <h4 style={{ fontSize: '1.2rem', marginBottom: '16px', textAlign: 'center' }}>📅 Request Reservation</h4>
                  
                  {token ? (
                    user.UserType === 'Tenant' ? (
                      <form onSubmit={handleBookListing} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Check-in Date</label>
                          <input 
                            type="date" 
                            className="premium-input"
                            required
                            min={new Date().toISOString().split('T')[0]}
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                          />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Check-out Date</label>
                          <input 
                            type="date" 
                            className="premium-input"
                            required
                            min={startDate || new Date().toISOString().split('T')[0]}
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                          />
                        </div>

                        {/* Rent projection */}
                        {startDate && endDate && (
                          <div style={{ 
                            background: 'rgba(99,102,241,0.08)', 
                            border: '1px dashed rgba(99,102,241,0.3)',
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-sm)',
                            margin: '8px 0',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}>
                            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Projected Cost:</span>
                            <span style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--primary)' }}>
                              ₹ {calculateTotalRent()}
                            </span>
                          </div>
                        )}

                        <button 
                          type="submit" 
                          className="premium-btn" 
                          disabled={bookingLoading}
                          style={{ width: '100%', marginTop: '8px' }}
                        >
                          {bookingLoading ? 'Submitting request...' : 'Book Room Now'}
                        </button>
                      </form>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)' }}>
                        <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>You are logged in as a <strong>{user.UserType}</strong>.</p>
                        <p style={{ fontSize: '0.8rem' }}>Please register a <strong>Renter</strong> account if you wish to reserve or rent properties.</p>
                      </div>
                    )
                  ) : (
                    <div style={{ textAlign: 'center', padding: '24px 0', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        Securely request reservations, contact owners, and track booking approvals by signing in.
                      </p>
                      <button 
                        onClick={() => {
                          setSelectedProperty(null);
                          window.location.href = '/login';
                        }} 
                        className="premium-btn"
                        style={{ width: '100%', padding: '10px 16px' }}
                      >
                        Sign In / Register
                      </button>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        </div>
      )}

      {/* Keyframe spinner */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Home;
