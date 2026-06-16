import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from './Toast';

const Login = () => {
  const { loginUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Please enter both email and password.', 'warning');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('http://localhost:8000/api/user/login', {
        Email: email,
        Password: password
      });

      const { token, user } = response.data;
      
      // Save in context
      loginUser(token, user);
      
      addToast(`Welcome back, ${user.Name}!`, 'success');
      
      // Redirect based on role or to dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      const errorMsg = error.response?.data?.message || 'Authentication failed. Please verify credentials.';
      addToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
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
        background: 'rgba(15, 23, 42, 0.7)'
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'rgba(99, 102, 241, 0.1)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            fontSize: '1.8rem'
          }}>
            🔒
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
            Sign in
          </h2>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>
              Email Address
            </label>
            <input 
              type="email" 
              placeholder="Email Address"
              className="premium-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted)' }}>
              Password
            </label>
            <input 
              type="password" 
              placeholder="Password"
              className="premium-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="premium-btn" 
            disabled={loading}
            style={{ width: '100%', padding: '14px', marginTop: '8px' }}
          >
            {loading ? 'Verifying Account...' : 'Sign in'}
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', fontSize: '0.82rem' }}>
          <Link to="/forgot-password" style={{ color: 'var(--text-muted)', textDecoration: 'underline' }}>
            Forgot Password?
          </Link>
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>
            Create an Account
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;
