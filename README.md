# TDC Matchmaker Dashboard MVP

**Sample Login Credentials:**
- Username: `admin`
- Password: `password123`

## Write-up: Architecture, Logic, and AI Integration

**Tech Choices:** The MVP is built using React (Vite) for a fast, modern frontend, and Node.js/Express for a lightweight backend. The frontend utilizes custom centralized CSS variables to deliver a premium aesthetic with seamless Dark/Light mode toggling, ensuring matchmakers can work comfortably in any environment. The backend interacts with a mock JSON database simulating over 100 diverse Indian matrimonial profiles, allowing for realistic testing without needing a full SQL/NoSQL database setup initially.

**Matching Logic & AI Usage:** The matching system utilizes a hybrid approach. First, a rule-based engine filters the pool based on gender-specific constraints (e.g., men looking for women who are younger, shorter, and align on child preferences; women looking for men with equal/higher income and compatible values). Second, the top filtered candidates are sent to the **Google Gemini API**, which evaluates the qualitative "fit" based on the profiles and returns a quantitative score along with a 1-2 sentence contextual reason (e.g., "High Potential Match: Both share strong family values and similar career trajectories"). Furthermore, when a matchmaker decides to send a match, Gemini generates a personalized introductory email tailored to the specific shared attributes of the two clients.

**Assumptions Made:** It is assumed that the primary filtering fields (age, income, height) are strictly adhered to by the rule engine to save LLM tokens, and only the refined shortlist is evaluated by the AI. It is also assumed that the mock JSON data accurately represents the structure of TDC's future production database. Finally, for deployment, it is assumed that the frontend will be connected to a Vercel project (using zero-config Vite deployment) and the backend to a Render web service, with environment variables (`GEMINI_API_KEY`, `PORT`) configured securely on the Render dashboard.

## Deployment Instructions

### Vercel (Frontend)
1. Push this repository to GitHub.
2. In Vercel, import the repository.
3. Set the Root Directory to `frontend`.
4. Vercel will automatically detect Vite. Click Deploy.

### Render (Backend)
1. In Render, create a new Web Service and connect the GitHub repo.
2. Set the Root Directory to `backend`.
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Environment Variables: Add your `GEMINI_API_KEY` here.
