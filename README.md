# Code Indenter — Full Stack Project
**by Mohan**

A full-stack code indentation tool built with React + Vite (frontend) and Node.js + Express + MySQL (backend).

---

## 📁 Project Structure

```
FSD_MOHAN/
├── backend/
│   ├── server.js          # Express REST API
│   ├── schema.sql         # MySQL schema
│   ├── package.json
│   └── .env.example       # Copy to .env and fill in credentials
└── frontend/
    ├── src/
    │   ├── App.jsx        # Main React app
    │   ├── index.css      # Global styles
    │   └── main.jsx       # Entry point
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🚀 Setup & Run

### 1. Database
```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env          # Edit with your DB credentials
npm install
npm run dev                   # Starts on http://localhost:6000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev                   # Starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## ✨ Features

- **Multi-language indentation** — JS, TS, Python, Java, C, C++, C#, Go, Rust, HTML, CSS, SCSS
- **3 indent styles** — 2 spaces, 4 spaces, tabs
- **Persistent history** — All indentation runs saved to MySQL
- **History management** — View, load back into editor, delete entries
- **Copy to clipboard** — One-click copy of indented output
- **Dark cyberpunk UI** — Space Mono + DM Sans typography

---

## 🔌 API Endpoints

| Method | Route              | Description             |
|--------|--------------------|-------------------------|
| POST   | `/api/indent`      | Indent code + save      |
| GET    | `/api/history`     | List last 50 entries    |
| GET    | `/api/history/:id` | Get single entry        |
| DELETE | `/api/history/:id` | Delete entry            |
| GET    | `/api/health`      | Health check            |

---

## 🛠 Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | React 18, Vite, Axios       |
| Backend   | Node.js, Express.js         |
| Database  | MySQL + mysql2              |
| Styling   | CSS-in-JS (inline styles)   |
| Fonts     | DM Sans, Space Mono (Google)|
