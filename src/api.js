// import axios from 'axios';

// // ⚠️ REPLACE THESE WITH THE KEYS FROM YOUR TEAMMATES
// const CONFIG = {
//   apiKey: 'YOUR_IBM_API_KEY', 
//   agentId: 'YOUR_AGENT_ID',       // Found in "Embedded agent" tab
//   serviceUrl: 'YOUR_SERVICE_URL'  // e.g. https://api.us-south.orchestrate.watson.cloud.ibm.com
// };

// // 1. Get Authentication Token from IBM Cloud
// const getIamToken = async () => {
//   const params = new URLSearchParams();
//   params.append('grant_type', 'urn:ibm:params:oauth:grant-type:apikey');
//   params.append('apikey', CONFIG.apiKey);

//   try {
//     const res = await axios.post('https://iam.cloud.ibm.com/identity/token', params, {
//       headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
//     });
//     return res.data.access_token;
//   } catch (err) {
//     console.error("Auth Error:", err);
//     throw new Error("Failed to authenticate with IBM Cloud");
//   }
// };

// // 2. Send Message to the Sentinel Agent
// export const sendMessageToAgent = async (text, sessionId = null) => {
//   try {
//     const token = await getIamToken();
    
//     const payload = {
//       agent_id: CONFIG.agentId,
//       input: { text: text },
//       ...(sessionId && { session_id: sessionId }) 
//     };

//     const res = await axios.post(`${CONFIG.serviceUrl}/v1/orchestrate/runs`, payload, {
//       headers: {
//         'Authorization': `Bearer ${token}`,
//         'Content-Type': 'application/json'
//       }
//     });

//     return {
//       text: res.data.output.text || "No response text received.",
//       sessionId: res.data.session_id 
//     };
//   } catch (error) {
//     console.error("Agent Error:", error);
//     return { text: "⚠️ Error: Could not reach the Sentinel. Check console/network tab." };
//   }
// };

// MOCK API - RUNS WITHOUT IBM KEYS
// You can swap this with real code later when your team is ready.

export const sendMessageToAgent = async (text, sessionId = null) => {
  console.log("SENDING TO MOCK AGENT:", text);

  // 1. Simulate network delay (1.5 seconds) so it feels real
  await new Promise(resolve => setTimeout(resolve, 1500));

  // 2. Mock Logic: Return different answers based on input
  const lowerText = text.toLowerCase();
  
  let mockResponse = {
    text: "I received your message but I don't have a specific answer for that in demo mode. Try asking about 'auth' or 'architecture'.",
    sessionId: "mock-session-123"
  };

  // SCENARIO A: User asks for a diagram
  if (lowerText.includes('auth') || lowerText.includes('login') || lowerText.includes('flow')) {
    mockResponse.text = `
Here is the authentication sequence you requested. The system validates the JWT before allowing access to protected routes.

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

Let me know if you need the specific file paths for the AuthGuard component.
    `;
  } 
  
  // SCENARIO B: User asks about structure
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