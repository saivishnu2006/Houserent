import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../common/Toast';

const AllUsers = () => {
  const { token, user: currentUser } = useAuth();
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      addToast('Could not load user list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const handleApproveOwner = async (userId, name) => {
    if (!window.confirm(`Verify and approve ${name} as a legit property owner?`)) return;

    try {
      const response = await axios.patch(
        `http://localhost:8000/api/admin/approve-owner/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      addToast(response.data.message, 'success');
      fetchUsers();
    } catch (error) {
      console.error('Approve owner error:', error);
      addToast(error.response?.data?.message || 'Failed to approve owner.', 'error');
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (userId === currentUser.UserID) {
      addToast('You cannot delete your own Administrator account.', 'warning');
      return;
    }
    if (!window.confirm(`Are you absolutely sure you want to permanently delete the account of ${name}? This action is irreversible.`)) return;

    try {
      await axios.delete(`http://localhost:8000/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      addToast(`Account of ${name} removed.`, 'success');
      fetchUsers();
    } catch (error) {
      console.error('Delete user error:', error);
      addToast('Failed to delete user.', 'error');
    }
  };

  return (
    <div>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>User Base Directory</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
        Track user roles, delete illegitimate accounts, and verify registering Landlords & Agents.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          Loading user records...
        </div>
      ) : users.length === 0 ? (
        <div className="glass-card" style={{ padding: '45px', textAlign: 'center' }}>
          No user accounts registered in the database.
        </div>
      ) : (
        <div className="glass-card" style={{ overflowX: 'auto', background: 'rgba(15,23,42,0.4)', padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.82rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>User ID</th>
                <th style={{ padding: '12px 16px' }}>Name</th>
                <th style={{ padding: '12px 16px' }}>Email</th>
                <th style={{ padding: '12px 16px' }}>Type</th>
                <th style={{ padding: '12px 16px' }}>Granted (Owners Only)</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.UserID} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                  
                  {/* User ID */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                    {u.UserID}
                  </td>

                  {/* Name */}
                  <td style={{ padding: '16px', color: 'var(--text-main)', fontWeight: '600' }}>
                    {u.Name}
                  </td>

                  {/* Email */}
                  <td style={{ padding: '16px', color: 'var(--text-muted)' }}>
                    {u.Email}
                  </td>

                  {/* Type / Role */}
                  <td style={{ padding: '16px', color: 'var(--text-main)' }}>
                    <span style={{ 
                      background: u.UserType === 'Admin' ? 'rgba(168, 85, 247, 0.15)' : u.UserType === 'Tenant' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                      color: u.UserType === 'Admin' ? '#a855f7' : u.UserType === 'Tenant' ? '#6366f1' : '#3b82f6',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      textTransform: 'capitalize'
                    }}>
                      {u.UserType === 'Tenant' ? 'Renter' : u.UserType}
                    </span>
                  </td>

                  {/* Granted column */}
                  <td style={{ padding: '16px' }}>
                    {u.UserType === 'Tenant' || u.UserType === 'Admin' ? (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                        N/A
                      </span>
                    ) : u.IsApproved ? (
                      <span className="status-badge confirmed" style={{ padding: '4px 10px', fontSize: '0.72rem' }}>
                        granted
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApproveOwner(u.UserID, u.Name)}
                        className="premium-btn"
                        style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'var(--primary-gradient)', boxShadow: 'none' }}
                      >
                        Grant
                      </button>
                    )}
                  </td>

                  {/* Actions column */}
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleDeleteUser(u.UserID, u.Name)}
                      className="premium-btn"
                      style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', boxShadow: 'none' }}
                    >
                      Delete
                    </button>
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

export default AllUsers;
