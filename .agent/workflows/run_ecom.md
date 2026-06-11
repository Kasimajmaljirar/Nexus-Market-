---
description: How to run the eCommerce project
---

## Prerequisites
1. **Node.js** (v18+) installed for the frontend (if using a bundler).
2. **Python** (3.10+) installed for the backend.
3. **SQLite** (comes with Python) – the project uses `schema.sql` to initialise the DB.
4. **Git** (optional) to clone the repository.

## Step‑by‑step
1. **Clone / locate the project**
   ```
   // turbo
   cd C:\Users\User\OneDrive\Desktop\ecom
   ```
2. **Set up the Python virtual environment**
   ```
   // turbo
   python -m venv venv
   .\venv\Scripts\activate
   pip install -r backend\requirements.txt
   ```
3. **Initialise the SQLite database**
   ```
   // turbo
   sqlite3 backend\ecom.db < backend\schema.sql
   ```
4. **Run the backend server** (the `db.py` file contains a Flask app)
   ```
   // turbo
   python backend\db.py
   ```
   The server will start on `http://127.0.0.1:5000`.
5. **Serve the frontend**
   - **Option A – Simple static server** (no build step required):
     ```
     // turbo
     npx -y serve frontend
     ```
   - **Option B – Vite/React development server** (if the project uses Vite):
     ```
     // turbo
     cd frontend
     npm install
     npm run dev
     ```
   Open the URL shown in the terminal (usually `http://localhost:5173`).
6. **Verify the integration**
   - Browse to the frontend URL.
   - The app should fetch data from the Flask API at `http://127.0.0.1:5000`.
   - Check the browser console for any CORS errors; the Flask app includes `flask_cors.CORS` to allow requests.

## Common pitfalls
- **Port conflicts** – ensure nothing else is running on ports 5000 (backend) or 5173/3000 (frontend).
- **Virtual‑env activation** – on Windows use `venv\Scripts\activate`.
- **Missing dependencies** – run `pip install -r backend\requirements.txt` and `npm install` inside the frontend folder.
- **CORS** – if you modify the backend, keep `from flask_cors import CORS` and call `CORS(app)`.

## Clean‑up
- Stop the servers with `Ctrl+C`.
- Deactivate the Python env: `deactivate`.
- Remove the SQLite file if you want a fresh start: `del backend\ecom.db`.

---
*This workflow can be executed step‑by‑step. Steps marked with `// turbo` can be auto‑run using the `run_command` tool with `SafeToAutoRun: true`.*
