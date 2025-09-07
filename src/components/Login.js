// src/components/Login.js
import React, { useState, useContext } from "react";
import { AuthContext } from "./Auth";

const Login = ({ onLoggedIn }) => {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [working, setWorking] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setWorking(true);
    try {
      const data = await login(username.trim(), password);
      setWorking(false);
      if (onLoggedIn) onLoggedIn(data);
    } catch (err) {
      setWorking(false);
      setError(err.message || "Login failed");
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-header">Welcome Back</div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="inputWrap">
          <input placeholder="Username" value={username} onChange={(e)=>setUsername(e.target.value)} required />
        </label>
        <label className="inputWrap">
          <input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="primaryBtn" type="submit" disabled={working}>{working ? "Logging..." : "Login"}</button>
      </form>
      <div className="smallText">Don't have an account? <button className="linkBtn" onClick={()=>window.dispatchEvent(new CustomEvent('show-signup'))}>Sign Up</button></div>
    </div>
  );
};

export default Login;
