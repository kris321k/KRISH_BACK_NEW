// src/App.js
import React, { useState, useEffect, useContext } from "react"; // Import useContext
import { AuthProvider, AuthContext } from "./components/Auth"; // Import AuthContext
import Login from "./components/Login";
import Sign from "./components/Sign";
import Chatbot from "./components/Chatbot";
import "./index.css";

// This is the new component that will live inside the provider
function App() {
  const { token, checkToken } = useContext(AuthContext);
  const [view, setView] = useState("login");
  const [loading, setLoading] = useState(true); // Add loading state

  useEffect(() => {
    const showSignup = () => setView("signup");
    const showLogin = () => setView("login");
    window.addEventListener('show-signup', showSignup);
    window.addEventListener('show-login', showLogin);
    return () => {
      window.removeEventListener('show-signup', showSignup);
      window.removeEventListener('show-login', showLogin);
    };
  }, []);

  // --- THIS IS THE KEY ADDITION ---
  useEffect(() => {
    const validateSession = async () => {
      if (localStorage.getItem("token")) {
        await checkToken();
      }
      setLoading(false);
    };
    validateSession();
  }, []); // Run only once on app load

  if (loading) {
    return <div>Loading...</div>; // Show a loader while checking the token
  }

  return (
    <div className="appWrap">
      {!token && view === "login" && <Login />}
      {!token && view === "signup" && <Sign />}
      {token && <Chatbot />}
    </div>
  );
}

// Your old AppContainer becomes this
function AppContainer() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}

export default AppContainer;