import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import mermaid from 'mermaid';
import { sendMessageToAgent } from './api'; 
import { FiSend, FiCpu, FiLayers } from 'react-icons/fi';
import { BsStars } from 'react-icons/bs';
import './App.css';

// Initialize Mermaid with the new "Premium" palette
mermaid.initialize({ 
  startOnLoad: true, 
  theme: 'base',
  themeVariables: {
    darkMode: true,
    background: '#1e1e20', // Matches .mermaid CSS class
    primaryColor: '#2d2d2d',
    lineColor: '#a8c7fa',   // Google Blue lines
    textColor: '#e3e3e3',
    mainBkg: '#1e1e20',
    nodeBorder: '#a8c7fa'
  }
});

function App() {
  const [messages, setMessages] = useState([
    { role: 'agent', content: 'System initialized. I am the **Living Repository Sentinel**. Ask me about the architecture or request a process flow.' }
  ]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [diagramCode, setDiagramCode] = useState('');
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (diagramCode) {
      setTimeout(() => mermaid.contentLoaded(), 200);
    }
  }, [diagramCode]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const response = await sendMessageToAgent(userMsg.content, sessionId);
    
    let cleanText = response.text;
    
    // Extract Mermaid Code Block
    if (response.text.includes('```mermaid')) {
      const match = response.text.match(/```mermaid([\s\S]*?)```/);
      if (match) {
        setDiagramCode(match[1]);
        cleanText = response.text.replace(match[0], ''); // Remove diagram code from chat text
      }
    }

    setMessages(prev => [...prev, { role: 'agent', content: cleanText }]);
    setSessionId(response.sessionId);
    setLoading(false);
  };

  return (
    <div className="sentinel-container">
      {/* LEFT: CHAT PANEL */}
      <div className="chat-panel">
        
        {/* Glass Header */}
        <div className="header">
          <div className="brand">
            <BsStars style={{ marginRight: 10, color: '#a8c7fa' }} /> 
            Living Sentinel
          </div>
          <div className="status-badge">
            <div className="status-dot"></div>
            Online
          </div>
        </div>
        
        {/* Messages */}
        <div className="messages-area">
          {messages.map((m, i) => (
            <div key={i} className={`message-row ${m.role}`}>
              {m.role === 'agent' && (
                <div className="avatar">
                  <BsStars />
                </div>
              )}
              
              <div className="message-content">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="message-row agent">
              <div className="avatar"><BsStars /></div>
              <div className="message-content" style={{ color: '#777', fontStyle: 'italic' }}>
                Processing repository context...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Floating Glass Input */}
        <div className="input-container">
          <div className="input-bar">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              onKeyPress={e => e.key === 'Enter' && handleSend()} 
              placeholder="Query the codebase..."
              disabled={loading}
              autoFocus
            />
            <button className="send-btn" onClick={handleSend} disabled={loading || !input.trim()}>
              <FiSend size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT: VISUAL CANVAS */}
      <div className="visual-panel">
        <div className="visual-header">
          <FiLayers /> &nbsp; ARCHITECTURAL MAP
        </div>
        
        <div className="diagram-canvas">
          {diagramCode ? (
            <div className="mermaid">
              {diagramCode}
            </div>
          ) : (
            <div className="empty-state">
              <FiCpu className="empty-icon" />
              <h3>Awaiting Context</h3>
              <p>Ask for a specific flow (e.g., "Show Auth Sequence") to generate a live map.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;