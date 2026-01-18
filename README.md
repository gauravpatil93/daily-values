# Daily Values AI

A modern, AI-powered nutrition tracker built with React (Vite) and FastAPI (Python).

## 🚀 Quick Start (Ubuntu/Linux)

### Prerequisites
- **Node.js**: v18+ (`sudo apt install nodejs npm`)
- **Python**: v3.10+ (`sudo apt install python3 python3-pip`)
- **Make**: (`sudo apt install make`)

### Setup

1.  **Clone the repository** (if you haven't already).
2.  **Environment Variables**:
    ```bash
    cp server/.env.example server/.env
    # Edit server/.env and add your GROQ_API_KEY
    ```
3.  **Install Dependencies**:
    ```bash
    make install
    ```
4.  **Run the App**:
    ```bash
    make run
    ```
    - Server: `http://localhost:8000`
    - Client: `http://localhost:5173`

## 🛠️ Tech Stack
- **Frontend**: React, Material UI, Vite
- **Backend**: FastAPI, Python
- **AI**: Groq (Llama 3)
- **Database**: SQLite (Local)

## 🔒 Security
- API Keys are managed via `.env` files.
- Never commit `.env` to version control.
