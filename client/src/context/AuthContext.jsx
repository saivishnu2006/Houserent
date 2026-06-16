import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Retrieve credentials from localStorage on boot
    const storedUser = localStorage.getItem('househunt_user');
    const storedToken = localStorage.getItem('househunt_token');
    
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  const loginUser = (userToken, userData) => {
    setToken(userToken);
    setUser(userData);
    localStorage.setItem('househunt_token', userToken);
    localStorage.setItem('househunt_user', JSON.stringify(userData));
  };

  const logoutUser = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('househunt_token');
    localStorage.removeItem('househunt_user');
  };

  const updateProfileApproval = (isApproved) => {
    if (user) {
      const updated = { ...user, IsApproved: isApproved };
      setUser(updated);
      localStorage.setItem('househunt_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, loginUser, logoutUser, updateProfileApproval }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
