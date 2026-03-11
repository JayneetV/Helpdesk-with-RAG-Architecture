# AI Helpdesk Prototype

This project is an AI-powered internal company helpdesk using RAG (Retrieval-Augmented Generation) to answer employee questions and create support tickets. It consists of a React frontend and a Django backend.

## Architecture

* **Frontend:** Built with React, Vite, and Tailwind CSS. Connects to backend APIs via JWT Authentication.
* **Backend:** Built with Django and Django REST Framework. Uses **JWT Authentication** for API security.
* **AI & RAG Pipeline:** Uses the **Gemini API** for embeddings and chat, powered by a local **ChromaDB** Vector Database to search through the Knowledge Base and provide context-aware answers.

## Getting Started

To run the application locally, you will need to start both the frontend development server and the backend Django server.

### 1. Backend Setup
Navigate to the `backend/` directory and follow the instructions in the [Backend README](./backend/README.md).

### 2. Frontend Setup
Navigate to the `frontend/` directory and follow the instructions in the [Frontend README](./frontend/README.md).

## Project Structure

```text
Helpdesk/
├── backend/       # Django backend application, API endpoints, and AI integrations
├── frontend/      # React/Vite frontend application and UI components
└── README.md      # This file
```
