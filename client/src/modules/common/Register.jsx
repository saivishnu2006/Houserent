import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useToast } from './Toast';

const Register = () => {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('Tenant'); // Default: Tenant
  const [location, setLocation] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password || !userType) {
      addToast('Please fill in all mandatory fields.', 'warning');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('http://localhost:8000/api/user/register', {
        Name: name,
        Email: email,
        Phone: phone,
        Password: password,
        UserType: userType,
        CurrentLocation: location,
        ProfileImage: profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
      });

      addToast(response.data.message, 'success');
      
      // Auto redirect to login screen
      navigate('/login');
    } catch (error) {
      console.error('Registration error:', error);
      const errorMsg = error.response?.data?.message || 'Registration failed. Please check inputs.';
      addToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '90vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: '40px 20px'
    }}>
      <div className="glass-card" style={{ 
        width: '100%', 
        maxWidth: '500px', 
        padding: '40px',
        background: 'rgba(15, 23, 42, 0.5)'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
            Get <span className="hero-gradient">Started</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Create an account to explore elite house rentals.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* User Role Selection Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>
              I want to list or rent:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {['Tenant', 'Landlord', 'Agent'].map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setUserType(role)}
                  style={{
                    background: userType === role ? 'var(--primary-gradient)' : 'rgba(30, 41, 59, 0.4)',
                    color: '#fff',
                    border: userType === role ? 'none' : '1px solid var(--border-color)',
                    padding: '10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.82rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {role === 'Tenant' ? 'Renter' : role}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Full Name *</label>
            <input 
              type="text" 
              placeholder="e.g., Alexander Wright"
              className="premium-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Email *</label>
              <input 
                type="email" 
                placeholder="e.g., alex@wright.com"
                className="premium-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Phone *</label>
              <input 
                type="text" 
                placeholder="e.g., 415-555-0199"
                className="premium-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Password *</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="premium-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Location</label>
              <input 
                type="text" 
                placeholder="e.g., San Francisco, CA"
                className="premium-input"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Avatar Url</label>
              <input 
                type="text" 
                placeholder="Image link (optional)"
                className="premium-input"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
              />
            </div>
          </div>

          {userType !== 'Tenant' && (
            <div style={{ 
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px dashed rgba(245, 158, 11, 0.3)',
              padding: '10px 14px',
              borderRadius: '6px',
              fontSize: '0.78rem',
              color: 'var(--color-pending)',
              lineHeight: 1.4
            }}>
              <strong>Note:</strong> Landlord and Agent accounts require administrative validation before property listings can be published to renters.
            </div>
          )}

          <button 
            type="submit" 
            className="premium-btn" 
            disabled={loading}
            style={{ width: '100%', padding: '14px', marginTop: '8px' }}
          >
            {loading ? 'Registering Account...' : 'Register Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;
