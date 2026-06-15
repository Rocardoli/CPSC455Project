import { createContext, useContext, useState } from 'react';
import { getCurrentUser, getUserById, users } from '../data/mockData';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(getCurrentUser());
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const login = (email, password) => {
    // Simulated login — find user by email
    const user = users.find((u) => u.email === email);
    if (user) {
      setCurrentUser(user);
      setIsAuthenticated(true);
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials' };
  };

  const signup = (userData) => {
    // Simulated signup
    setCurrentUser({ ...getCurrentUser(), ...userData });
    setIsAuthenticated(true);
    return { success: true };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const switchUser = (userId) => {
    const user = getUserById(userId);
    if (user) {
      setCurrentUser(user);
      setIsAuthenticated(true);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        login,
        signup,
        logout,
        switchUser,
        allUsers: users,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
