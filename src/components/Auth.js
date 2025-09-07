// src/components/Auth.js
import React, { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

const API = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api";

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [userId, setUserId] = useState(localStorage.getItem("userId") || null);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentStep, setCurrentStep] = useState(null);
  const [loading, setLoading] = useState(false);
  // --- NEW STATE ---
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("userId", userId);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      setChatHistory([]);
      setCurrentStep(null);
    }
  }, [token, userId]);

  const signup = async (username, password) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) throw new Error(data.error || "Signup failed");
      setToken(data.token);
      setUserId(data.userId);
      setChatHistory(data.chatHistory || []);
      setCurrentStep(data.currentStep || "0");
      // --- SET NEW USER FLAG ---
      setIsNewUser(true); 
      return data;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      setLoading(false);
      if (!res.ok) throw new Error(data.error || "Login failed");
      setToken(data.token);
      setUserId(data.userId);
      setChatHistory(data.chatHistory || []);
      setCurrentStep(data.currentStep || "0");
      // --- ENSURE NEW USER FLAG IS FALSE ---
      setIsNewUser(false);
      return data;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const checkToken = async () => {
    if (!token) return null;
    try {
      const res = await fetch(`${API}/auth/checkToken`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        logout();
        return null;
      }
      const data = await res.json();
      setChatHistory(data.chatHistory || []);
      setCurrentStep(data.currentStep || "0");
      // --- ENSURE NEW USER FLAG IS FALSE ---
      setIsNewUser(false);
      return data;
    } catch (err) {
      console.error("Token check failed:", err);
      logout();
      return null;
    }
  };

  const logout = () => {
    setToken(null);
    setUserId(null);
    setChatHistory([]);
    setCurrentStep(null);
    setIsNewUser(false);
  };
  
  // --- NEW FUNCTION TO RESET THE FLAG ---
  const acknowledgeNewUser = () => {
    setIsNewUser(false);
  };

  return (
    <AuthContext.Provider value={{
      token, userId, chatHistory, currentStep, loading, isNewUser, // <-- export new state
      signup, login, logout, checkToken, setChatHistory, setCurrentStep, acknowledgeNewUser // <-- export new function
    }}>
      {children}
    </AuthContext.Provider>
  );
};