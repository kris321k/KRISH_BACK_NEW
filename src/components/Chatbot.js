// src/components/Chatbot.js
import React, { useEffect, useState, useContext, useRef } from "react";
import { AuthContext } from "./Auth";

const API = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";


// --- A. New Privacy Modal Component ---
const PrivacyModal = ({ onClose }) => (
  <div className="modal-backdrop">
    <div className="modal-card">
      <h3>Welcome! Your Privacy is Important.</h3>
      <p>
        This is a private and secure space for you to work through the steps.
        Your conversation history is only visible to you after you log in.
        Please feel free to be open and honest.
      </p>
      <div className="btn-row">
        <button className="btn primary" onClick={onClose}>
          Understood, Let's Begin
        </button>
      </div>
    </div>
  </div>
);

const Chatbot = () => {
  // --- B. State and Context Management ---
  const { token, logout, chatHistory, isNewUser, acknowledgeNewUser } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Cooldown timer state
  const [cooldown, setCooldown] = useState(0);
  const [isNextDisabled, setIsNextDisabled] = useState(false);

  const messagesEnd = useRef(null);
  const cooldownInterval = useRef(null);

  // --- C. Effects ---
  // Effect to initialize chat and show privacy modal for new users
  useEffect(() => {
    if (isNewUser) {
      setShowPrivacyModal(true);
    }
    setMessages(chatHistory || []);
  }, [chatHistory, isNewUser]);

  // Effect to manage the cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      cooldownInterval.current = setInterval(() => {
        setCooldown(prev => prev - 1);
      }, 1000);
    } else {
      clearInterval(cooldownInterval.current);
      setIsNextDisabled(false);
    }
    return () => clearInterval(cooldownInterval.current);
  }, [cooldown]);

  // Effect to scroll to the latest message
  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);


  // --- D. Core Functions ---
  const handleCloseModal = () => {
    setShowPrivacyModal(false);
    acknowledgeNewUser(); // Let context know the user has seen the modal
  };

  const sendNext = async () => {
    if (!token || sending || isNextDisabled) return;

    const userMsg = { id: `user-${Date.now()}`, sender: "user", text: "Next" };
    setMessages(prev => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await fetch(`${API}/bot`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: "Next" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bot error");

      setTyping(true);
      const delay = data.delay || 1000;

      setTimeout(() => {
        setTyping(false);
        const botMsg = {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: data.text || null,
          images: data.images || [],
          attachments: data.attachments || [],
        };
        setMessages(prev => [...prev, botMsg]);

        // Start cooldown timer
        setIsNextDisabled(true);
        setCooldown(Math.ceil(delay / 1000));
      }, 750); // Small fixed delay for "typing" feel

    } catch (err) {
      setTyping(false);
      console.error(err);
      setMessages(prev => [...prev, { id: `err-${Date.now()}`, sender: "bot", text: "Sorry, something went wrong." }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {showPrivacyModal && <PrivacyModal onClose={handleCloseModal} />}

      <div className="chatbot-root">
        <header className="chat-header">
          <div className="title">Roy T. AA 12 Steps Guide</div>
          <button className="logoutBtn" onClick={logout}>Log Out</button>
        </header>

        <div className="chat-body">
          <div className="message-column">
            {messages.length === 0 && !typing && (
              <div className="placeholder">Welcome! Click "Next" to begin the step study.</div>
            )}

            {messages.map((m, idx) => (
              <div key={m.id || idx} className={`bubble ${m.sender === "bot" ? "bot" : "user"}`}>
                {m.text && <div className="bubble-text" dangerouslySetInnerHTML={{ __html: m.text.replace(/\n/g, "<br/>") }} />}
                {m.images?.map((src, i) => <img key={i} src={src} alt={`Attachment ${i}`} className="chat-image" />)}
                {m.attachments?.map((att, i) => (
                  <div key={i} className="attachment">
                    {att.type === "audio" && <audio controls src={`${API}${att.url}`} style={{ width: '100%' }} />}
                    {att.type === "video" && <video controls src={`${API}${att.url}`} style={{ maxWidth: "100%" }} />}
                    {att.type === "pdf" && <a href={`${API}${att.url}`} target="_blank" rel="noreferrer">View {att.caption || 'PDF'}</a>}
                  </div>
                ))}
              </div>
            ))}

            {typing && <div className="bubble bot typing">Roy is typing...</div>}
            <div ref={messagesEnd} />
          </div>
        </div>

        {/* --- E. New Footer with Cooldown Timer --- */}
        <footer className="bottomFooter">
          <div className="container">
            <button
              className="primary-next"
              onClick={sendNext}
              disabled={sending || typing || isNextDisabled}
            >
              {sending ? "Sending..." : "Next"}
              <span className="icon">➜</span>
            </button>

            <div className="footer-actions">
              <a href="tel:+123456789" title="Call" className="icon-btn phone">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"></path></svg>
              </a>
              <a href="https://wa.me/123456789" title="WhatsApp" target="_blank" rel="noopener noreferrer" className="icon-btn wa">
                WA
              </a>
              <a href="https://example.com" title="Custom Link" target="_blank" rel="noopener noreferrer" className="icon-btn custom">
                <img src="/public/images/RC_logo.png" alt="RC" />
              </a>
            </div>

            {isNextDisabled && cooldown > 0 && (
              <div className="next-status">
                Next available in {cooldown}s
              </div>
            )}
          </div>
        </footer>
      </div>
    </>
  );
};

export default Chatbot;