# Frontend - AI Helpdesk Prototype

This directory contains the React and Vite frontend for the AI Helpdesk Prototype. It provides the user interface for asking questions and creating ticket requests.

## Run Locally

**Prerequisites:**  Node.js (18+ recommended)

1. **Install dependencies:**
   Navigate to the `frontend` directory and install the necessary Node modules.
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the frontend directory based on `.env.example`.
   ```env
   VITE_APP_URL="http://localhost:3000"
   ```
   *(Note: The Gemini API Key is purposefully kept securely on the Django backend, not the frontend).*

3. **Run the development server:**
   Start Vite to serve the React application.
   ```bash
   npm run dev
   ```

The frontend application should now be accessible locally, typically at `http://localhost:3000` or the port specified by Vite.
