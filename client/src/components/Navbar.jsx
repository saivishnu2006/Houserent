import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../modules/common/Toast';

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    addToast('Logged out successfully.', 'info');
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 1000, padding: '16px 24px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        
        {/* Brand */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.6rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
          <span style={{ 
            background: 'var(--primary-gradient)', 
            padding: '4px 10px', 
            borderRadius: 'var(--radius-sm)', 
            color: '#fff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem'
          }}>
            ⌂
          </span>
          <span className="hero-gradient" style={{ letterSpacing: '-0.03em' }}>Nivaas</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }} className="nav-desktop">
          {user ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-main)' }}>
                  Hi {user.UserType === 'Tenant' ? 'Rent' : user.UserType === 'Landlord' || user.UserType === 'Agent' ? 'Property' : user.Name}
                </span>
                <button 
                  onClick={handleLogout} 
                  className="premium-btn" 
                  style={{ 
                    padding: '8px 18px', 
                    fontSize: '0.82rem', 
                    marginLeft: '12px',
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    border: 'none',
                    boxShadow: 'none',
                    color: '#fff',
                    borderRadius: '4px'
                  }}
                >
                  Log Out
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <Link 
                to="/" 
                style={{ 
                  color: isActive('/') ? 'var(--text-main)' : 'var(--text-muted)', 
                  fontWeight: '500',
                  fontSize: '0.92rem'
                }}
              >
                Home
              </Link>
              <Link 
                to="/login" 
                style={{ 
                  color: isActive('/login') ? 'var(--text-main)' : 'var(--text-muted)', 
                  fontWeight: '500',
                  fontSize: '0.92rem'
                }}
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className="premium-btn" 
                style={{ 
                  padding: '8px 18px', 
                  fontSize: '0.88rem',
                  background: 'var(--primary-gradient)',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '4px'
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{ 
            background: 'none', 
            border: 'none', 
            color: 'var(--text-main)', 
            fontSize: '1.5rem', 
            cursor: 'pointer', 
            display: 'none'
          }}
          className="nav-mobile-toggle"
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Drawer (visible conditionally) */}
      {mobileMenuOpen && (
        <div style={{ 
          position: 'absolute', 
          top: '100%', 
          left: 0, 
          right: 0, 
          background: 'rgba(9, 13, 22, 0.98)', 
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-color)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          zIndex: 999
        }}>
          {user ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontWeight: '600' }}>
                  Hi {user.UserType === 'Tenant' ? 'Rent' : user.UserType === 'Landlord' || user.UserType === 'Agent' ? 'Property' : user.Name}
                </span>
              </div>
              <button 
                onClick={handleLogout} 
                className="premium-btn" 
                style={{ width: '100%', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', border: 'none', color: '#fff' }}
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-main)', fontSize: '1.1rem' }}>Home</Link>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--text-main)', fontSize: '1.1rem' }}>Login</Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="premium-btn" style={{ width: '100%' }}>Register</Link>
            </>
          )}
        </div>
      )}

      {/* Inline styles for basic responsiveness */}
      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-mobile-toggle { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
