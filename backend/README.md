# Backend - AI Helpdesk Prototype

This directory contains the Django backend for the AI Helpdesk Prototype. It provides REST API endpoints, secures routes with JWT Authentication, and orchestrates the RAG pipeline using a local ChromaDB Vector Database and the Google Gemini API.

## Prerequisites

* Python (3.10 or higher recommended)
* `pip` (Python package installer)

## Setup Instructions

1. **Create and Activate a Virtual Environment:**
   It is highly recommended to use a virtual environment.
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```

2. **Install Dependencies:**
   Install all the required Python packages using `requirements.txt`.
   *(Note: Ensure you have a requirements.txt file, or use pip to install Django, djangorestframework, etc.)*
   ```bash
   pip install -r requirements.txt
   ```

3. **Database Setup:**
   Apply database migrations to set up the SQLite database schema.
   ```bash
   python manage.py migrate
   ```

4. **Environment Variables:**
   Create a `.env` file in this backend directory to securely store your API Keys. It should look like this:
   ```env
   SECRET_KEY="your-secret-key-here"
   DEBUG=True
   GEMINI_API_KEY="AIzaSyYourGeminiKeyHere"
   ```

5. **Generate Starting Data (Optional but Recommended):**
   To test the AI Chat and Vector Search, run the seed script which populates ChromaDB and SQLite with dummy articles, users, and tickets.
   ```bash
   python seed.py
   ```

5. **Run the Development Server:**
   Start the Django development server on your local machine.
   ```bash
   python manage.py runserver
   ```
   The backend API should now be running, typically at `http://127.0.0.1:8000/`.
