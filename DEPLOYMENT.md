# ApexMotors: Production Deployment Guide (Render & Vercel)

This document provides a step-by-step walkthrough to deploy the ApexMotors full-stack application to **Render** (backend & database) and **Vercel** (frontend).

---

## 🗄️ Step 1: Deploy a PostgreSQL Database on Render

Since the in-memory H2 database wipes all data on restart/idle, we will spin up a free PostgreSQL instance on Render:

1. Log in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New** (top-right) -> **PostgreSQL**.
3. Configure the database fields:
   * **Name:** `apexmotors-db`
   * **Database Name:** `apexmotors`
   * **User:** `admin`
   * **Region:** Choose the region closest to you.
4. Click **Create Database**.
5. Once active, locate the **Internal Database URL** and **External Database URL**. You will need these credentials in the next step.

---

## 🚀 Step 2: Deploy the Spring Boot Backend on Render

We will deploy the backend using the pre-configured root [Dockerfile](file:///d:/car-dealership-system/Dockerfile):

1. On the Render Dashboard, click **New** -> **Web Service**.
2. Select **Build and deploy from a Git repository**. Connect your GitHub repository.
3. Configure the Web Service parameters:
   * **Name:** `apexmotors-backend`
   * **Language:** `Docker` (Render will automatically detect and build the root `Dockerfile` without changing directories)
   * **Root Directory:** (Leave blank / root directory `.`)
4. Scroll down and click **Advanced** to add **Environment Variables**:
   * `SPRING_DATASOURCE_URL` = `jdbc:postgresql://dpg-d99a5n7aqgkc73fvb0gg-a/apexmotors_v79u`
   * `SPRING_DATASOURCE_USERNAME` = `admin`
   * `SPRING_DATASOURCE_PASSWORD` = `QdeNaVj2yjCndiL0FK0qAVa1qDnOg9mP`
   * `SPRING_JPA_DATABASE_PLATFORM` = `org.hibernate.dialect.PostgreSQLDialect`
   * `SPRING_DATASOURCE_DRIVER_CLASS_NAME` = `org.postgresql.Driver`
   * `SPRING_H2_CONSOLE_ENABLED` = `false`
   * `ALLOWED_ORIGINS` = `https://your-vercel-domain.vercel.app` (You can update this after Vercel deployment, or use `*` for initial testing)
5. Click **Create Web Service**.
6. Once deployed, note down your backend URL (e.g. `https://apexmotors-backend.onrender.com`).

---

## 🎨 Step 3: Deploy the React Frontend on Vercel

1. Log in to the [Vercel Dashboard](https://vercel.com/).
2. Click **Add New** -> **Project**.
3. Import your connected GitHub repository.
4. Configure the build settings:
   * **Framework Preset:** `Vite`
   * **Root Directory:** `frontend`
5. Open the **Environment Variables** accordion and add:
   * `VITE_API_BASE_URL` = `https://apexmotors-backend.onrender.com` (Your Render backend URL)
6. Click **Deploy**.
7. Once deployed, Vercel will give you a domain link (e.g., `https://apexmotors.vercel.app`).
8. **IMPORTANT**: Return to your Render backend service settings and update `ALLOWED_ORIGINS` to contain your Vercel URL (e.g., `https://apexmotors.vercel.app`) to resolve CORS securely in production!

---

## 💡 Troubleshooting & Tips

* **Cold Starts**: Render's free tier spins down web services after 15 minutes of inactivity. The first API request after a spin-down may take ~50 seconds.
* **CORS Blocked**: If you see CORS errors in the browser console, double-check that your `ALLOWED_ORIGINS` environment variable on Render matches your Vercel domain exactly (without trailing slashes).
