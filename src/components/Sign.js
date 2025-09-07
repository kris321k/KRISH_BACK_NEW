// src/components/Sign.js
import React, { useState, useContext } from "react";
import { AuthContext } from "./Auth";

const Sign = ({ onSignedUp }) => {
  const { signup } = useContext(AuthContext);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [working, setWorking] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setWorking(true);
    try {
      const data = await signup(username.trim(), password);
      setWorking(false);
      if (onSignedUp) onSignedUp(data);
    } catch (err) {
      setWorking(false);
      setError(err.message || "Signup failed");
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-header">Create Account</div>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="inputWrap">
          <input placeholder="Username" value={username} onChange={(e)=>setUsername(e.target.value)} minLength={3} required />
        </label>
        <label className="inputWrap">
          <input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} required />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="primaryBtn" type="submit" disabled={working}>{working ? "Creating..." : "Sign Up"}</button>
      </form>
      <div className="smallText">Already have an account? <button className="linkBtn" onClick={()=>window.dispatchEvent(new CustomEvent('show-login'))}>Login</button></div>
    </div>
  );
};

export default Sign;
