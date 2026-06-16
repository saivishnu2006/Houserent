import React from 'react';

const AllPropertiesCards = ({ property, onGetInfo }) => {
  const { 
    PropertyType, AdType, Address, Location, OwnerContact, Amount, RentAmount, Status, Images 
  } = property;
  
  const mainImage = Images?.[0] || 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80';
  const displayAddress = Address || Location || 'No Address Provided';
  const displayType = `${PropertyType || 'Residential'} - ${AdType || 'Rent'}`;
  const displayContact = OwnerContact || (property.OwnerID?.Phone) || 'N/A';
  const displayAmount = Amount !== undefined ? Amount : RentAmount;
  const isAvailable = Status === 'Available';

  return (
    <article className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      
      {/* Top Image */}
      <div style={{ position: 'relative', height: '180px', width: '100%', overflow: 'hidden' }}>
        <img 
          src={mainImage} 
          alt={displayAddress} 
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
      </div>

      {/* Body content */}
      <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        
        {/* Address */}
        <h4 style={{ 
          fontSize: '0.95rem', 
          fontWeight: '700', 
          lineHeight: '1.4', 
          color: 'var(--text-main)',
          height: '44px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical'
        }}>
          {displayAddress}
        </h4>

        {/* Type - Ad Type */}
        <div style={{ fontSize: '0.78rem', textTransform: 'lowercase', color: 'var(--text-muted)' }}>
          {displayType}
        </div>

        {/* Owner Contact */}
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Owner: <span style={{ color: 'var(--text-main)' }}>{displayContact}</span>
        </div>

        {/* Availability status */}
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Availability: <span style={{ 
            color: isAvailable ? 'var(--color-success)' : 'var(--color-danger)', 
            fontWeight: '600' 
          }}>{isAvailable ? 'Available' : 'Unavailable'}</span>
        </div>

        {/* Price in Rupees */}
        <div style={{ 
          fontSize: '1.15rem', 
          fontWeight: '800', 
          color: 'var(--primary)',
          marginTop: '4px' 
        }}>
          Price: ₹ {displayAmount}
        </div>

        {/* Action Button */}
        <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
          <button 
            onClick={onGetInfo}
            className="premium-btn" 
            style={{ width: '100%', padding: '10px', fontSize: '0.85rem' }}
          >
            Get Info / Book
          </button>
        </div>

      </div>

    </article>
  );
};

export default AllPropertiesCards;
