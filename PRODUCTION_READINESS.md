# Production Readiness Checklist - Skill-Sniper

Dieses Dokument enthält alle notwendigen Informationen und API-Keys, um Skill-Sniper in der Produktionsumgebung in Betrieb zu nehmen.

## 🔑 Benötigte API-Keys & Umgebungsvariablen

Bitte trage die folgenden Keys in die `.env` Dateien des Backends und Cores ein.

### 🗄️ Supabase (Backend & Core)
*   `SUPABASE_URL`: Die URL deines Supabase Projekts (z.B. `https://xyz.supabase.co`)
*   `SUPABASE_ANON_KEY`: Der öffentliche API-Key
*   `SUPABASE_SERVICE_ROLE_KEY`: Der Service-Role Key (für administrative Aufgaben)

### 🤖 AI Processing (OpenAI)
*   `OPENAI_API_KEY`: Dein OpenAI API-Key (sk-...)

### 📧 Outreach (Emails)
*   `RESEND_API_KEY`: API-Key von [Resend](https://resend.com)

### 📱 Outreach (SMS)
*   `TWILIO_ACCOUNT_SID`: Twilio Account SID
*   `TWILIO_AUTH_TOKEN`: Twilio Auth Token
*   `TWILIO_PHONE_NUMBER`: Deine Twilio Telefonnummer

---

## 🚀 Deployment Informationen

### 🎨 Frontend (Marketing)
*   **Plattform:** Vercel
*   **Root Directory:** `marketing/`
*   **Build Command:** None (Static HTML)
*   **Output Directory:** `.`

### ⚙️ Backend (Cloud-Backend)
*   **Plattform:** Docker (z.B. Railway, Render, DigitalOcean)
*   **Dockerfile:** Befindet sich in `backend/Dockerfile`
*   **Port:** 3000

### 🧠 Core (Scanner)
*   **Plattform:** Node.js Server / VPS
*   **Setup:** `npm install` im `core` Verzeichnis.
*   **Start:** `node core/scripts/scanner.js` oder via PM2.

---

## 📝 Setup Schritte
1. Supabase Projekt erstellen und Schema aus `backend/supabase_schema.sql` einspielen.
2. API-Keys in der Host-Umgebung (Vercel/Docker) hinterlegen.
3. Backend deployen.
4. Core-Scanner auf einem VPS mit Internetzugang starten.
