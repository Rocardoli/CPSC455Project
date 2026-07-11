import { createContext, useContext, useState } from 'react';
import { getUserById, users } from '../data/mockData';
import { signUpUser, loginUser } from '../api/authApi';
import { auth } from '../config/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

const AuthContext = createContext();

function normalizeUser(user) {
  const userId = user.id || user._id || user.uid;

  const firstName =
      user.firstName ||
      user.firstname ||
      '';

  const lastName =
      user.lastName ||
      user.lastname ||
      '';

  return {
    ...user,

    id: userId,
    _id: userId,
    uid: userId,

    firstName,
    lastName,

    firstname: firstName,
    lastname: lastName
  };
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem('couchme-user');

    if (!storedUser) {
      return null;
    }

    try {
      return normalizeUser(JSON.parse(storedUser));
    } catch (error) {
      localStorage.removeItem('couchme-user');
      localStorage.removeItem('couchme-token');
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('couchme-token');
  });

  // // Track Firebase authenticated state （debug)
  // useEffect(() => {
  //   if (!auth) return;
  //
  //   const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
  //     if (firebaseUser) {
  //       try {
  //         const idToken = await firebaseUser.getIdToken();
  //         localStorage.setItem('couchme-token', idToken);
  //
  //         // Get profile from MongoDB via token verification
  //         const data = await verifyToken(idToken);
  //         if (data && data.success) {
  //           localStorage.setItem('couchme-user', JSON.stringify(data.user));
  //           setCurrentUser(data.user);
  //           setIsAuthenticated(true);
  //         }
  //       } catch (error) {
  //         console.error("Firebase auth state token verification failed:", error);
  //       }
  //     } else {
  //       // If not authenticated in Firebase and no local fallback session exists
  //       if (!localStorage.getItem('couchme-user')) {
  //         setIsAuthenticated(false);
  //         setCurrentUser(null);
  //       }
  //     }
  //   });
  //
  //   return unsubscribe;
  // }, []);

const login = async (email, password) => {
  try {
    const data = await loginUser(email, password);

    if (!data || !data.success) {
      return {
        success: false,
        error: 'Invalid credentials'
      };
    }

    const user = normalizeUser(data.user);

    localStorage.setItem('couchme-token', data.token);
    localStorage.setItem('couchme-user', JSON.stringify(user));

    setCurrentUser(user);
    setIsAuthenticated(true);

    return {
      success: true,
      user
    };
  } catch (error) {
    console.error("Login failed:", error);

    return {
      success: false,
      error: error.message || 'Login failed'
    };
  }
};

  const signup = async (userData) => {
    try {
      if (auth) {
        // Firebase Client Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
        const firebaseUser = userCredential.user;
        const idToken = await firebaseUser.getIdToken();
        
        // Pass UID and user details to backend to save profile in MongoDB
        const data = await signUpUser({
          ...userData,
          uid: firebaseUser.uid
        });
        
        if (data && data.success) {
          localStorage.setItem('couchme-token', idToken);
          localStorage.setItem('couchme-user', JSON.stringify(data.user));
          setCurrentUser(data.user);
          setIsAuthenticated(true);
          return { success: true };
        }
      }

      // Fallback local sign up
      const data = await signUpUser(userData);
      if (data && data.success) {
        localStorage.setItem('couchme-token', data.token);
        localStorage.setItem('couchme-user', JSON.stringify(data.user));
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        return { success: true };
      }
      return { success: false, error: 'Registration failed' };
    } catch (error) {
      console.error("Signup failed:", error);
      return { success: false, error: error.message || 'Signup failed' };
    }
  };

  const logout = async () => {
    try {
      if (auth) {
        await signOut(auth);
      }
    } catch (error) {
      console.error("Firebase signOut failed:", error);
    }
    localStorage.removeItem('couchme-token');
    localStorage.removeItem('couchme-user');
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  const switchUser = (userId) => {
    const user = getUserById(userId);
    if (user) {
      localStorage.setItem('couchme-user', JSON.stringify(user));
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
