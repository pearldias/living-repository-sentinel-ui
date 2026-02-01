import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { sendMessageToAgent } from './api'; 
// Added FiMenu for the toggle button
import { FiSend, FiMessageSquare, FiUser, FiBook, FiTool, FiCpu, FiCast, FiMenu, FiX } from 'react-icons/fi';
import { BiBot } from 'react-icons/bi'; 
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { role: 'agent', content: '# Hello, welcome to Living Repository Sentinel\n\nI am the **Living Repo Sentinel**. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');
  // ⚡ NEW: State to control sidebar visibility
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    "Show me file structure",
    "Explain the authentication logic",
    "List all API endpoints",
    "What dependencies are we using?"
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (textOverride = null) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const userMsg = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const response = await sendMessageToAgent(userMsg.content, sessionId);
    
    let cleanText = response.text.replace(/```mermaid[\s\S]*?```/g, '');

    setMessages(prev => [...prev, { role: 'agent', content: cleanText }]);
    if (response.sessionId) setSessionId(response.sessionId);
    setLoading(false);
  };

  return (
    <div className="sentinel-container">
      
      {/* --- SIDEBAR (Collapsible) --- */}
      <div className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
           <div className="status-badge">Online</div>
           {/* Close button for mobile/when open */}
           <button className="icon-btn close-sidebar" onClick={() => setIsSidebarOpen(false)}>
             <FiX />
           </button>
        </div>
        
        <div className="nav-menu">
          <div className={`nav-item ${activeTab === 'Profile' ? 'active' : ''}`} onClick={() => setActiveTab('Profile')}>
            <FiUser className="nav-icon" /> <span className="nav-text">Profile</span>
          </div>
          <div className={`nav-item ${activeTab === 'Knowledge' ? 'active' : ''}`} onClick={() => setActiveTab('Knowledge')}>
            <FiBook className="nav-icon" /> <span className="nav-text">Knowledge</span>
          </div>
          <div className={`nav-item ${activeTab === 'Toolset' ? 'active' : ''}`} onClick={() => setActiveTab('Toolset')}>
            <FiTool className="nav-icon" /> <span className="nav-text">Toolset</span>
          </div>
          <div className={`nav-item ${activeTab === 'Behavior' ? 'active' : ''}`} onClick={() => setActiveTab('Behavior')}>
            <FiCpu className="nav-icon" /> <span className="nav-text">Behavior</span>
          </div>
          <div className={`nav-item ${activeTab === 'Channels' ? 'active' : ''}`} onClick={() => setActiveTab('Channels')}>
            <FiCast className="nav-icon" /> <span className="nav-text">Channels</span> <span className="tag">Preview</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <span className="legal">Legal Notice +</span>
        </div>
      </div>

      {/* --- MAIN CHAT AREA --- */}
      <div className="main-content">
        
        {/* Header */}
        <div className="header">
          <div className="brand">
            {/* ⚡ NEW: Toggle Button */}
            <button className="icon-btn toggle-sidebar" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
              <FiMenu size={20} />
            </button>
            
            <FiMessageSquare size={20} style={{ color: '#0f62fe' }} />
            <span className="brand-name">Living Repo Sentinel</span>
          </div>
          <div className="header-actions">
             <button className="action-btn">Build with AI</button>
             <button className="action-btn primary">Talk to agent</button>
          </div>
        </div>
        
        {/* Messages */}
        <div className="messages-area">
          {messages.map((m, i) => (
            <div key={i} className={`message-row ${m.role}`}>
              {m.role === 'agent' && i > 0 && (
                <div className="avatar">
                  <BiBot size={24} />
                </div>
              )}
              
              <div className="message-content">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            </div>
          ))}

          {messages.length < 3 && !loading && (
            <div className="quick-prompts-container">
              <div className="quick-label">Suggested Actions</div>
              <div className="quick-list">
                {quickPrompts.map((prompt, i) => (
                  <button key={i} className="quick-btn" onClick={() => handleSend(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {loading && (
            <div className="message-row agent">
              <div className="avatar"><BiBot size={24} /></div>
              <div className="message-content" style={{ color: '#525252', fontStyle: 'italic' }}>
                Processing...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="input-container">
          <div className="input-wrapper">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              onKeyPress={e => e.key === 'Enter' && handleSend()} 
              placeholder="Type a message..."
              disabled={loading}
              autoFocus
            />
            <button className="send-btn" onClick={() => handleSend()} disabled={loading || !input.trim()}>
              <FiSend size={18} />
            </button>
          </div>
          <div className="disclaimer">
            Accuracy of generated answers may vary. Please double-check responses.
          </div>
        </div>
      </div>

    </div>
  );
}

export default App;