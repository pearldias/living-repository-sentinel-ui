import axios from 'axios';

// Backend API Configuration
// The backend runs on port 8050 (configured in .env)
const BACKEND_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:8050'
  : `http://${window.location.hostname}:8050`;

/**
 * Send a message to the Living Repository Sentinel backend.
 * 
 * The backend at /api/query:
 * 1. Retrieves relevant context from the knowledge base (ChromaDB)
 * 2. Generates a response using IBM Granite LLM
 * 3. Returns the response with source references
 */
export const sendMessageToAgent = async (text, sessionId = null) => {
  console.log("Sending to Sentinel backend:", text);

  try {
    const response = await axios.post(`${BACKEND_URL}/api/query`, {
      query: text,
      validate_response: false
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 60000 // 60 second timeout for LLM responses
    });

    // Format the response
    let responseText = response.data.response;

    // Add source references if available
    if (response.data.sources && response.data.sources.length > 0) {
      responseText += '\n\n**Sources:**\n';
      response.data.sources.forEach((source, idx) => {
        responseText += `- ${source}\n`;
      });
    }

    return {
      text: responseText,
      sessionId: sessionId || 'sentinel-session'
    };

  } catch (error) {
    console.error("Sentinel API Error:", error);

    // Provide helpful error messages
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      return {
        text: `⚠️ **Backend Not Running**\n\nThe Sentinel backend is not accessible at ${BACKEND_URL}.\n\nTo start it, run:\n\`\`\`bash\ncd /home/azureuser/ibm/phase2-guide\nsource ../hk_venv/bin/activate\npython -m src.main\n\`\`\``,
        sessionId: sessionId
      };
    }

    if (error.response?.status === 500) {
      return {
        text: `⚠️ **Backend Error**\n\n${error.response.data?.detail || 'Internal server error'}`,
        sessionId: sessionId
      };
    }

    return {
      text: `⚠️ Error connecting to Sentinel: ${error.message}`,
      sessionId: sessionId
    };
  }
};


// ============================================================
// MOCK API - Fallback when backend is not available
// ============================================================
export const sendMessageToAgentMock = async (text, sessionId = null) => {
  console.log("USING MOCK API:", text);

  await new Promise(resolve => setTimeout(resolve, 1500));

  const lowerText = text.toLowerCase();

  let mockResponse = {
    text: "I received your message but the backend is not connected. The WatsonX Orchestrate chat widget should work correctly.",
    sessionId: "mock-session-123"
  };

  if (lowerText.includes('auth') || lowerText.includes('login') || lowerText.includes('flow')) {
    mockResponse.text = `
Here is the authentication sequence you requested.

\`\`\`mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant AuthGuard
    participant API
    
    User->>Frontend: Clicks Login
    Frontend->>AuthGuard: Send Credentials
    AuthGuard->>API: POST /login
    API-->>AuthGuard: Return 200 OK (JWT)
    AuthGuard-->>Frontend: Store Token
    Frontend-->>User: Redirect to Dashboard
\`\`\`
    `;
  }
  else if (lowerText.includes('structure') || lowerText.includes('architecture')) {
    mockResponse.text = `
The repository follows a clean architecture pattern.

\`\`\`mermaid
graph TD;
    src-->api;
    src-->components;
    src-->pages;
    components-->Button;
    components-->Navbar;
    api-->axiosConfig;
\`\`\`
    `;
  }

  return mockResponse;
};