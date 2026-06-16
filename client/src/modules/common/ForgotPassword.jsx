import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from './Toast';

const ForgotPassword = () => {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      addToast('Please specify a valid email address.', 'warning');
      return;
    }

    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      addToast('Password recovery instructions sent to your email.', 'success');
    }, 1500);
  };

  return (
    <div style={{ 
      minHeight: '80vh', 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: '40px 20px'
    }}>
      <div className="glass-card" style={{ 
        width: '100%', 
        maxWidth: '440px', 
        padding: '40px',
        background: 'rgba(15, 23, 42, 0.5)'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>
            Reset <span className="hero-gradient">Credentials</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            We'll send recovery links to secure your account.
          </p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>
                Registered Email Address
              </label>
              <input 
                type="email" 
                placeholder="e.g., alex@househunt.com"
                className="premium-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className="premium-btn" 
              disabled={loading}
              style={{ width: '100%', padding: '14px', marginTop: '8px' }}
            >
              {loading ? 'Sending link...' : 'Send Recovery Link'}
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ 
              background: 'var(--color-success-bg)', 
              color: 'var(--color-success)', 
              width: '64px', height: '64px',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem',
              margin: '0 auto 20px'
            }}>
              ✓
            </div>
            <h4 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Email Dispatched</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '24px' }}>
              If an account is associated with <strong>{email}</strong>, you will receive password reset instructions within a few minutes.
            </p>
            <button 
              onClick={() => setSubmitted(false)} 
              className="premium-btn premium-btn-secondary" 
              style={{ width: '100%' }}
            >
              Try Another Email
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '28px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.88rem' }}>
            ← Back to Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;
