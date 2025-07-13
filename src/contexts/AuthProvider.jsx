import React, { useEffect, useState, useCallback } from "react";
import { AuthContext } from "./AuthContext";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../../firebase.init";

const authProvider = new GoogleAuthProvider();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Token handling
  const setTokenToLocalStorage = (token) => {
    localStorage.setItem("access-token", token);
  };

  const getTokenFromLocalStorage = useCallback(() => {
    return localStorage.getItem("access-token");
  }, []);

  const removeTokenFromLocalStorage = useCallback(() => {
    localStorage.removeItem("access-token");
  }, []);

  // Fetch JWT token from backend
  const getJWTToken = useCallback(async (user) => {
    if (!user?.email) return null;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/jwt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });

      const data = await res.json();
      if (data.token) {
        setTokenToLocalStorage(data.token);
        return data.token;
      }
    } catch (error) {
      console.error("JWT fetch error:", error);
    }
    return null;
  }, []);

  // Verify JWT token
  const verifyToken = useCallback(async () => {
    const token = getTokenFromLocalStorage();
    if (!token) return false;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/verify-token`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();
      if (data.valid) return true;
      removeTokenFromLocalStorage();
    } catch (error) {
      console.error("Token verify error:", error);
      removeTokenFromLocalStorage();
    }
    return false;
  }, [getTokenFromLocalStorage, removeTokenFromLocalStorage]);

  // Firebase Auth Methods
  const createUser = async (email, password, photoURL, name) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, {
        displayName: name,
        photoURL: photoURL,
      });

      const updatedUser = {
        ...userCredential.user,
        displayName: name,
        photoURL,
      };

      setUser(updatedUser);
      await getJWTToken(updatedUser);
      return userCredential;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const signIn = (email, password) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const googleSignIn = () => {
    setLoading(true);
    return signInWithPopup(auth, authProvider);
  };

  const logOut = () => {
    setLoading(true);
    removeTokenFromLocalStorage();
    return signOut(auth);
  };

  // Backend Auth for custom registration/login
  const registerUser = useCallback(
    async (name, email, password, role = "participant") => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });

        const data = await res.json();
        if (res.ok && data.token) {
          setTokenToLocalStorage(data.token);
          return { success: true, user: data.user, token: data.token };
        }
        return { success: false, error: data.error };
      } catch (error) {
        return { success: false, error: "Network error" };
      }
    },
    []
  );

  const loginWithEmailPassword = useCallback(async (email, password) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        setTokenToLocalStorage(data.token);
        return { success: true, user: data.user, token: data.token };
      }
      return { success: false, error: data.error };

    } catch (error) {
      return { success: false, error: "Network error" };
    }
  }, []);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        const token = await getJWTToken(currentUser);

        try {
          const res = await fetch(
            `${import.meta.env.VITE_API_URL}/users/${currentUser.email}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            }
          );

          const data = await res.json();
          if (res.ok) {
            setUser({
              ...currentUser,
              role: data.role,
              displayName: data.name || currentUser.displayName,
              photoURL: data.photoURL || currentUser.photoURL,
            });
          } else {
            setUser(currentUser); // Fallback
          }
        } catch (err) {
          console.error("Error fetching user:", err);
          setUser(currentUser); // Fallback
        }
      } else {
        removeTokenFromLocalStorage();
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [getJWTToken, removeTokenFromLocalStorage]);

  // On mount token check
  useEffect(() => {
    const checkToken = async () => {
      const token = getTokenFromLocalStorage();
      if (token && !user) {
        await verifyToken();
      }
    };
    checkToken();
  }, [getTokenFromLocalStorage, verifyToken, user]);

  // Profile management functions
  const fetchUserProfile = useCallback(async () => {
    try {
      const token = getTokenFromLocalStorage();
      if (!token) return null;

      const response = await fetch(`${import.meta.env.VITE_API_URL}/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const profileData = await response.json();
        return profileData;
      }
      return null;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  }, [getTokenFromLocalStorage]);

  const updateUserProfile = useCallback(async (profileData) => {
    try {
      const token = getTokenFromLocalStorage();
      if (!token) throw new Error('No authentication token');

      const response = await fetch(`${import.meta.env.VITE_API_URL}/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Update the user state with new profile data
        setUser(prevUser => ({
          ...prevUser,
          ...data.user
        }));
        return { success: true, user: data.user };
      } else {
        throw new Error(data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: error.message };
    }
  }, [getTokenFromLocalStorage]);

  const authInfo = {
    user,
    loading,
    createUser,
    signIn,
    googleSignIn,
    logOut,
    getJWTToken,
    getTokenFromLocalStorage,
    removeTokenFromLocalStorage,
    verifyToken,
    loginWithEmailPassword,
    registerUser,
    fetchUserProfile,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;
