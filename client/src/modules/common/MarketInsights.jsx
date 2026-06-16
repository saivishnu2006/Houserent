import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MarketInsights = () => {
  const [selectedLocation, setSelectedLocation] = useState('Beverly Hills, CA');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);

  // Available locations in the database/app
  const locations = [
    'Beverly Hills, CA',
    'Downtown San Francisco, CA',
    'Malibu, CA',
    'Austin, TX'
  ];

  // Static simulated trend & insight data for these locations to show premium infographics
  const simulatedInsights = {
    'Beverly Hills, CA': {
      priceTrend: [8200, 8400, 8500, 8500], // Last 4 quarters
      appreciationRate: '+5.8% YoY',
      rentalYield: '4.8%',
      demandLevel: 'High',
      crimeRate: 'Very Low (15% below national average)',
      schools: [
        { name: 'Beverly Hills High School', rating: 'A+' },
        { name: 'El Rodeo Elementary School', rating: 'A' },
        { name: 'Hawthorne School', rating: 'A' }
      ],
      transportScore: 78,
      transitDesc: 'Highly accessible, private garage infrastructure preferred.',
      investmentAdvice: 'Excellent wealth preservation area. High rental demand from executives and high-net-worth individuals.'
    },
    'Downtown San Francisco, CA': {
      priceTrend: [4500, 4300, 4200, 4200],
      appreciationRate: '+3.2% YoY',
      rentalYield: '5.6%',
      demandLevel: 'Moderate',
      crimeRate: 'Moderate',
      schools: [
        { name: 'Lowell High School', rating: 'A+' },
        { name: 'Francisco Middle School', rating: 'B+' },
        { name: 'Sherman Elementary School', rating: 'A' }
      ],
      transportScore: 96,
      transitDesc: 'World-class public transit, walkable score of 98. Garage parking is premium.',
      investmentAdvice: 'Slightly volatile buy opportunity. High demand for young tech workforce rentals. Great yield potential.'
    },
    'Malibu, CA': {
      priceTrend: [2300, 2500, 2600, 2600],
      appreciationRate: '+8.1% YoY',
      rentalYield: '4.2%',
      demandLevel: 'Extremely High',
      crimeRate: 'Very Low (25% below national average)',
      schools: [
        { name: 'Malibu High School', rating: 'A' },
        { name: 'Webster Elementary School', rating: 'A+' }
      ],
      transportScore: 62,
      transitDesc: 'Pacific Coast Highway transit, primary reliance on personal cars.',
      investmentAdvice: 'Strong vacation and luxury seasonal rental potential. High equity appreciation and luxury demand.'
    },
    'Austin, TX': {
      priceTrend: [3000, 3100, 3200, 3200],
      appreciationRate: '+6.5% YoY',
      rentalYield: '6.1%',
      demandLevel: 'High',
      crimeRate: 'Low',
      schools: [
        { name: 'Liberal Arts & Science Academy', rating: 'A+' },
        { name: 'Canyon Vista Middle School', rating: 'A+' },
        { name: 'Spicewood Elementary School', rating: 'A' }
      ],
      transportScore: 70,
      transitDesc: 'Developing transit network, bus lines and highway corridors.',
      investmentAdvice: 'Top tier cash-flow market. Extremely high yield percentage. Driven by massive technology sector expansion.'
    }
  };

  useEffect(() => {
    const fetchActiveCount = async () => {
      try {
        setLoading(true);
        // Fetch properties matching location to count active listings
        const res = await axios.get('http://localhost:8000/api/user/properties', {
          params: { location: selectedLocation }
        });
        setProperties(res.data);
      } catch (err) {
        console.error('Error fetching property counts:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActiveCount();
  }, [selectedLocation]);

  const activeInsight = simulatedInsights[selectedLocation] || simulatedInsights['Beverly Hills, CA'];

  // Calculate local average rent from actual data if available, otherwise fallback to trend
  const actualAverage = properties.length > 0 
    ? Math.round(properties.reduce((sum, p) => sum + (p.Amount !== undefined ? p.Amount : p.RentAmount), 0) / properties.length)
    : activeInsight.priceTrend[3];

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      
      {/* Header */}
      <header style={{ marginBottom: '36px', textAlign: 'center' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Real Estate Intelligence
        </span>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginTop: '4px' }}>
          Market <span className="hero-gradient">Insights & Trends</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '8px auto 0' }}>
          Explore localized average rents, neighborhood metrics, transport convenience, and investment growth scores.
        </p>
      </header>

      {/* Selector Control */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', background: 'rgba(15,23,42,0.3)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '600' }}>Select Neighborhood Area</label>
          <select 
            value={selectedLocation} 
            onChange={(e) => setSelectedLocation(e.target.value)} 
            className="premium-input premium-select"
            style={{ width: '280px' }}
          >
            {locations.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        {/* Live Database Metric */}
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ textAlign: 'right' }}>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Listings (DB)</span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--primary)' }}>
              {loading ? '...' : properties.length} Listings
            </strong>
          </div>
          <div style={{ textAlign: 'right', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
            <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Average Monthly Rate</span>
            <strong style={{ fontSize: '1.4rem', color: 'var(--color-success)' }}>
              ₹ {actualAverage}/mo
            </strong>
          </div>
        </div>
      </div>

      {/* Insights Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
        
        {/* Card 1: Rent Price Trends */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📊 Price Trends (Quarterly Average)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {activeInsight.priceTrend.map((price, idx) => {
              const maxPrice = Math.max(...activeInsight.priceTrend);
              const barWidth = `${(price / maxPrice) * 100}%`;
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>2025 Q{idx + 1}</span>
                    <strong style={{ color: 'var(--text-main)' }}>₹ {price}/mo</strong>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: barWidth, background: 'var(--primary-gradient)', borderRadius: '4px' }}></div>
                  </div>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: 'auto' }}>
            Prices reflect standard multi-bedroom luxury listings. Rates in {selectedLocation} are showing a <strong>{activeInsight.appreciationRate}</strong> change compared to last year.
          </p>
        </div>

        {/* Card 2: Neighborhood Ratings */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🏫 Neighborhood Details & Amenities
          </h3>
          
          {/* Schools */}
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
              Top Rated Local Schools
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeInsight.schools.map((school, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.82rem' }}>
                  <span>{school.name}</span>
                  <span style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 700 }}>
                    {school.rating}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Crime */}
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              Safety & Crime Rating
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>🛡️ {activeInsight.crimeRate}</p>
          </div>

          {/* Transport */}
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              Transit Score
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ 
                width: '54px', height: '54px', 
                borderRadius: '50%', 
                border: '3px solid var(--primary)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' 
              }}>
                {activeInsight.transportScore}
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0, flex: 1 }}>
                {activeInsight.transitDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Card 3: Investment Potential */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📈 Investment Potential & Forecast
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Annual Appreciation</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>{activeInsight.appreciationRate}</strong>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Average Rental Yield</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--color-success)' }}>{activeInsight.rentalYield}</strong>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Current Demand</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--color-pending)' }}>{activeInsight.demandLevel}</strong>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>Market Sentiment</span>
              <strong style={{ fontSize: '1.1rem', color: '#fff' }}>Strong Hold/Buy</strong>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginTop: 'auto' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              Analyst Assessment
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              💡 {activeInsight.investmentAdvice}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};

export default MarketInsights;
